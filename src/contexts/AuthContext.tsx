import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../utils/supabase';
import { getTelegramUser } from '../utils/telegram';
import { UserProfile } from '../types';

interface AuthContextType {
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_TELEGRAM_ID = parseInt(import.meta.env.VITE_ADMIN_TELEGRAM_ID || '0');

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const signInAndFetchProfile = async () => {
      try {
        const tgUser = getTelegramUser();
        if (!tgUser) {
          throw new Error('Не удалось получить данные пользователя Telegram');
        }

        // Используем кастомную аутентификацию через Supabase Function (Edge Function)
        // Это более безопасный способ, чем передавать все данные на клиент.
        // Для простоты демо, создадим JWT "вручную" - **ЭТО НЕБЕЗОПАСНО ДЛЯ ПРОДАКШЕНА**
        // В реальном приложении нужно создать Edge Function 'telegram-auth'
        
        // Временное небезопасное решение для демо
        const { data: { session }, error: sessionError } = await supabase.auth.signInWithPassword({
            email: `${tgUser.id}@telegram.user`,
            password: `tg_${tgUser.id}_secret`
        });

        let currentSession = session;
        
        // Если пользователь не вошел, пробуем его зарегистрировать
        if (sessionError && sessionError.message.includes('Invalid login credentials')) {
            const { data: { session: newSession }, error: signUpError } = await supabase.auth.signUp({
                email: `${tgUser.id}@telegram.user`,
                password: `tg_${tgUser.id}_secret`,
                options: {
                    data: {
                        full_name: `${tgUser.first_name} ${tgUser.last_name || ''}`.trim(),
                        username: tgUser.username,
                        telegram_id: tgUser.id
                    }
                }
            });

            if (signUpError) throw signUpError;
            currentSession = newSession;
        } else if (sessionError) {
            throw sessionError;
        }
        
        if (!currentSession) throw new Error("Не удалось аутентифицировать пользователя.");
        setSession(currentSession);


        // Получаем профиль пользователя
        const { data: userProfile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentSession.user.id)
          .single();
        
        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
          throw error;
        }

        if (userProfile) {
          setProfile(userProfile);
          setIsAdmin(userProfile.telegram_id === ADMIN_TELEGRAM_ID);
        } else {
            // Если профиля нет, создаем его
            const { data: newProfile, error: createError } = await supabase
                .from('profiles')
                .insert({
                    id: currentSession.user.id,
                    telegram_id: tgUser.id,
                    username: tgUser.username,
                    full_name: `${tgUser.first_name} ${tgUser.last_name || ''}`.trim(),
                    photos: tgUser.photo_url ? [tgUser.photo_url] : [],
                })
                .select()
                .single();

            if (createError) throw createError;
            setProfile(newProfile);
            setIsAdmin(newProfile.telegram_id === ADMIN_TELEGRAM_ID);
        }

      } catch (error) {
        console.error('Ошибка аутентификации:', error);
      } finally {
        setLoading(false);
      }
    };

    signInAndFetchProfile();

    // Слушаем изменения сессии
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
    });

    return () => {
        authListener.subscription.unsubscribe();
    };
  }, []);

  const value = {
    session,
    profile,
    loading,
    isAdmin,
    setProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  // a quick hack because context can be null
  return context!;
};
