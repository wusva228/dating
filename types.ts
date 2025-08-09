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

export interface User {
  id: number;
  telegramUsername: string;
  name: string;
  age: number;
  gender: Gender;
  height: number; // in cm
  zodiac: Zodiac;
  eyeColor: string;
  photos: string[];
  bio: string;
  isPremium: boolean;
  badges: BadgeType[];
  location?: { lat: number; lng: number };
  isBanned: boolean;
  banReason?: string;
}

export interface VerificationRequest {
  id: number;
  userId: number;
  userName: string;
  userPhoto: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PremiumRequest {
  id: number;
  userId: number;
  userName: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface BadgeRequest {
  id: number;
  userId: number;
  userName: string;
  badge: BadgeType;
  status: 'pending' | 'approved' | 'rejected';
}

export interface BanAppeal {
  id: number;
  userId: number;
  userName: string;
  reason: string;
  status: 'pending' | 'resolved';
}

export interface Report {
  id: number;
  reporterId: number;
  reporterName: string;
  reportedUserId: number;
  reportedUserName: string;
  reason: string;
  status: 'pending' | 'resolved';
}

export interface SupportTicket {
  id: number;
  userId: number;
  userName: string;
  message: string;
  status: 'pending' | 'resolved';
}
