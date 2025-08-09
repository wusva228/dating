import React from 'react';
import { BadgeType } from '../types';
import { BadgeIcon } from './icons';

interface BadgeProps {
  type: BadgeType;
  className?: string;
}

const badgeStyles: Record<BadgeType, string> = {
  [BadgeType.Verified]: 'bg-blue-500 text-white',
  [BadgeType.Premium]: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white',
  [BadgeType.Media]: 'bg-red-500 text-white',
  [BadgeType.Streamer]: 'bg-indigo-500 text-white',
  [BadgeType.Blogger]: 'bg-green-500 text-white',
  [BadgeType.Sheikh]: 'bg-yellow-400 text-slate-900',
};

const badgeLabels: Record<BadgeType, string> = {
  [BadgeType.Verified]: 'Проверен',
  [BadgeType.Premium]: 'Premium',
  [BadgeType.Media]: 'Медиа',
  [BadgeType.Streamer]: 'Стример',
  [BadgeType.Blogger]: 'Блогер',
  [BadgeType.Sheikh]: 'Шейх',
};


export const Badge: React.FC<BadgeProps> = ({ type, className }) => {
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeStyles[type]} ${className} shadow-md`}>
      <BadgeIcon className="w-4 h-4" />
      <span>{badgeLabels[type]}</span>
    </div>
  );
};
