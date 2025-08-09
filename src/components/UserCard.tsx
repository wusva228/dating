import React from 'react';
import { UserProfile } from '../types';
import { Badge } from './Badge';

interface UserCardProps {
  user: UserProfile;
}

export const UserCard: React.FC<UserCardProps> = ({ user }) => {
  const mainPhoto = user.photos && user.photos.length > 0 ? user.photos[0] : 'https://placekitten.com/500/700';
  
  return (
    <div className="relative w-full h-full rounded-2xl shadow-2xl overflow-hidden bg-slate-700">
      <img
        src={mainPhoto}
        alt={user.full_name ?? 'User'}
        className="w-full h-full object-cover"
        onError={(e) => { e.currentTarget.src = 'https://placekitten.com/500/700'; }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h2 className="text-3xl font-bold">
          {user.full_name}, <span className="font-light">{user.age}</span>
        </h2>
        <p className="text-slate-300 mt-1">@{user.username}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {user.badges.map((badge) => (
            <Badge key={badge} type={badge} />
          ))}
        </div>
      </div>
    </div>
  );
};
