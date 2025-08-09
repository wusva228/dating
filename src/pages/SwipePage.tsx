import React, { useMemo, useState, useEffect, useCallback } from 'react';
import TinderCard from 'react-tinder-card';
import { useAuth } from '../contexts/AuthContext';
import { UserCard } from '../components/UserCard';
import { CloseIcon, HeartIcon, SuperlikeIcon, FlagIcon } from '../components/icons';
import { UserProfile } from '../types';
import { hapticImpact, hapticNotification } from '../utils/telegram';
import { Modal } from '../components/Modal';
import { supabase } from '../utils/supabase';
import { Spinner } from '../components/Spinner';

type TinderCardApi = {
  swipe(dir: 'left' | 'right' | 'up' | 'down'): Promise<void>;
  restoreCard(): Promise<void>;
};

export const SwipePage: React.FC = () => {
  const { profile } = useAuth();
  const [usersToSwipe, setUsersToSwipe] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [userToReport, setUserToReport] = useState<UserProfile | null>(null);
  const [reportReason, setReportReason] = useState('');
  
  const childRefs = useMemo(() =>
      Array(usersToSwipe.length).fill(0).map(() => React.createRef<TinderCardApi>()),
    [usersToSwipe]
  );
  
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc('get_users_to_swipe');
    
    if (error) {
        console.error("Ошибка при загрузке пользователей:", error);
    } else if (data) {
        setUsersToSwipe(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if(profile) {
      fetchUsers();
    }
  }, [profile, fetchUsers]);


  const onSwipe = async (direction: 'pass' | 'like' | 'superlike', swipedUser: UserProfile) => {
    if(!profile) return;
    
    hapticImpact('medium');
    
    const { error } = await supabase.from('swipes').insert({
        swiper_id: profile.telegram_id,
        swiped_id: swipedUser.telegram_id,
        action: direction
    });
    if (error) {
        console.error('Ошибка сохранения свайпа:', error.message);
    }
  };
  
  const onCardLeftScreen = (name: string) => {
     setUsersToSwipe(prev => prev.filter(u => u.full_name !== name));
  };

  const triggerSwipe = (direction: 'left' | 'right' | 'up') => {
      const userToSwipeIndex = usersToSwipe.length - 1;
      if (userToSwipeIndex >= 0) {
        childRefs[userToSwipeIndex].current?.swipe(direction);
      }
  };
  
  const openReportModal = () => {
      const userToSwipeIndex = usersToSwipe.length - 1;
      if (userToSwipeIndex >= 0) {
        setUserToReport(usersToSwipe[userToSwipeIndex]);
        setReportModalOpen(true);
      }
  };

  const handleReport = async () => {
      if (userToReport && reportReason && profile) {
          const { error } = await supabase.from('reports').insert({
              reporter_id: profile.telegram_id,
              reported_id: userToReport.telegram_id,
              reason: reportReason
          });

          if(error) {
              hapticNotification('error');
              alert(`Ошибка: ${error.message}`);
          } else {
              hapticNotification('success');
              alert(`Жалоба на пользователя ${userToReport.full_name} отправлена.`);
              setReportModalOpen(false);
              setReportReason('');
              setUserToReport(null);
              triggerSwipe('left'); // Automatically dismiss the reported user
          }
      }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <div className="relative flex-grow flex items-center justify-center p-4">
        {usersToSwipe.length > 0 ? (
          <div className="w-full h-[70vh] max-w-sm max-h-[75vh] relative">
            {usersToSwipe.map((user, index) => (
              <TinderCard
                ref={childRefs[index]}
                className="absolute"
                key={user.id}
                onSwipe={(dir) => onSwipe(dir === 'right' ? 'like' : dir === 'up' ? 'superlike' : 'pass', user)}
                onCardLeftScreen={() => onCardLeftScreen(user.full_name ?? '')}
                preventSwipe={['down']}
              >
                <UserCard user={user} />
              </TinderCard>
            ))}
             <button onClick={openReportModal} title="Пожаловаться на пользователя" className="absolute top-4 right-4 z-20 p-2 bg-black/40 rounded-full text-white/70 hover:text-white hover:bg-black/60 transition-colors">
                <FlagIcon className="w-6 h-6" />
            </button>
          </div>
        ) : (
          <div className="text-center text-slate-400">
            <h2 className="text-2xl font-bold text-white">На сегодня всё!</h2>
            <p className="mt-2">Ты просмотрел все доступные анкеты. Загляни попозже.</p>
          </div>
        )}
      </div>

      {usersToSwipe.length > 0 && (
          <div className="flex justify-center items-center gap-6 p-4 pb-24">
            <button onClick={() => triggerSwipe('left')} className="p-4 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-yellow-500/20">
              <CloseIcon className="w-8 h-8 text-yellow-400" />
            </button>
            <button 
                onClick={() => {
                    if (profile?.is_premium) triggerSwipe('up');
                }} 
                className={`p-5 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-blue-500/20 ${!profile?.is_premium && 'opacity-50 cursor-not-allowed'}`}
                disabled={!profile?.is_premium}
                title={!profile?.is_premium ? "Доступно для Premium-пользователей" : "Супер лайк"}
            >
              <SuperlikeIcon className="w-10 h-10 text-blue-400" />
            </button>
            <button onClick={() => triggerSwipe('right')} className="p-4 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-pink-500/20">
              <HeartIcon className="w-8 h-8 text-pink-500" />
            </button>
          </div>
      )}
      <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title={`Жалоба на ${userToReport?.full_name}`}>
          <p className="text-slate-300 mb-4">Пожалуйста, укажите причину жалобы. Администрация рассмотрит ваше обращение.</p>
          <textarea 
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full bg-slate-700 p-2 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
              placeholder="Причина жалобы..."
              rows={3}
          />
          <button onClick={handleReport} className="w-full mt-4 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              Отправить жалобу
          </button>
      </Modal>
    </div>
  );
};
