import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, HeartIcon, MapIcon, UserIcon, AdminIcon } from './icons';
import { useApi } from '../contexts/ApiContext';

const navItems = [
  { path: '/', icon: HomeIcon, label: 'Свайпы' },
  { path: '/likes', icon: HeartIcon, label: 'Лайки' },
  { path: '/map', icon: MapIcon, label: 'Карта' },
  { path: '/profile', icon: UserIcon, label: 'Профиль' },
  { path: '/admin', icon: AdminIcon, label: 'Админ', adminOnly: true },
];

export const BottomNav: React.FC = () => {
  const { currentUser, ADMIN_USER_ID } = useApi();

  const activeClass = 'text-fuchsia-400';
  const inactiveClass = 'text-slate-400 hover:text-fuchsia-300';
  
  const visibleNavItems = navItems.filter(item => !item.adminOnly || currentUser.id === ADMIN_USER_ID);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/80 backdrop-blur-sm border-t border-slate-700 z-40">
      <div className="flex justify-around max-w-lg mx-auto h-16">
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `flex flex-col items-center justify-center w-full transition-colors duration-200 ${isActive ? activeClass : inactiveClass}`
            }
          >
            <item.icon className="h-7 w-7" />
            <span className="text-xs font-medium mt-0.5">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
