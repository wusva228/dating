
import React from 'react';
import { User } from '../types';
import { Badge } from './Badge';

interface UserCardProps {
  user: User;
}

export const UserCard: React.FC<UserCardProps> = ({ user }) => {
  return (
    <div className="relative w-full h-full rounded-2xl shadow-2xl overflow-hidden bg-slate-700">
      <img
        src={user.photos[0]}
        alt={user.name}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h2 className="text-3xl font-bold">
          {user.name}, <span className="font-light">{user.age}</span>
        </h2>
        <p className="text-slate-300 mt-1">@{user.telegramUsername}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {user.badges.map((badge) => (
            <Badge key={badge} type={badge} />
          ))}
        </div>
      </div>
    </div>
  );
};