// Типы данных, соответствующие ENUM в базе данных Supabase

export enum Gender {
  Male = 'Парень',
  Female = 'Девушка',
  NonBinary = 'Небинарная персона',
}

export enum Zodiac {
  Aries = 'Овен',
  Taurus = 'Телец',
  Gemini = 'Близнецы',
  Cancer = 'Рак',
  Leo = 'Лев',
  Virgo = 'Дева',
  Libra = 'Весы',
  Scorpio = 'Скорпион',
  Sagittarius = 'Стрелец',
  Capricorn = 'Козерог',
  Aquarius = 'Водолей',
  Pisces = 'Рыбы',
}

export enum BadgeType {
  Verified = 'Возраст подтвержден',
  Premium = 'Premium',
  Media = 'Медиа',
  Streamer = 'Стример',
  Blogger = 'Блогер',
  Sheikh = 'Шейх',
}

// Тип для профиля пользователя, соответствует таблице 'profiles'
export interface UserProfile {
  id: string; // uuid от auth.users
  telegram_id: number;
  username: string | null;
  full_name: string | null;
  age: number | null;
  gender: Gender | null;
  height: number | null;
  zodiac: Zodiac | null;
  eye_color: string | null;
  photos: string[];
  bio: string | null;
  is_premium: boolean;
  badges: BadgeType[];
  location: { lat: number; lng: number } | null;
  is_banned: boolean;
  ban_reason: string | null;
  created_at: string;
}

// Типы для таблиц запросов и обращений

interface BaseRequest {
  id: number;
  user_id: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  profiles: { full_name: string | null, username: string | null, photos: string[] };
}

export interface VerificationRequest extends BaseRequest {
  type: 'verification';
}

export interface PremiumRequest extends BaseRequest {
  type: 'premium';
}

export interface BadgeRequest extends BaseRequest {
  type: 'badge';
  badge_type: BadgeType;
}

export type AnyRequest = VerificationRequest | PremiumRequest | BadgeRequest;


interface BaseResolution {
    id: number;
    status: 'pending' | 'resolved';
    created_at: string;
}

export interface BanAppeal extends BaseResolution {
  user_id: number;
  reason: string;
  profiles: { full_name: string | null, username: string | null };
}

export interface Report extends BaseResolution {
  reporter_id: number;
  reported_id: number;
  reason: string;
  reporter: { full_name: string | null };
  reported: { full_name: string | null };
}

export interface SupportTicket extends BaseResolution {
  user_id: number;
  message: string;
  profiles: { full_name: string | null };
}
