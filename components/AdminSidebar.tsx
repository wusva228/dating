import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { UserIcon, ShieldCheckIcon, StarIcon, BanIcon, BellIcon, HomeIcon, BadgeIcon, FlagIcon, BugAntIcon } from './icons';

const adminNavItems = [
  { path: '/admin/users', icon: UserIcon, label: 'Пользователи' },
  { path: '/admin/verification', icon: ShieldCheckIcon, label: 'Запросы верификации' },
  { path: '/admin/premium', icon: StarIcon, label: 'Запросы Premium' },
  { path: '/admin/badges', icon: BadgeIcon, label: 'Запросы значков' },
  { path: '/admin/reports', icon: FlagIcon, label: 'Жалобы' },
  { path: '/admin/appeals', icon: BanIcon, label: 'Апелляции' },
  { path: '/admin/tickets', icon: BugAntIcon, label: 'Тикеты' },
];

export const AdminSidebar: React.FC = () => {
    const activeClass = 'bg-slate-700 text-white shadow-inner';
    const inactiveClass = 'text-slate-400 hover:bg-slate-700/50 hover:text-white';

  return (
    <div className="w-72 bg-slate-800 text-white flex-col h-screen hidden lg:flex">
      <div className="p-4 border-b border-slate-700">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="p-2 bg-fuchsia-600 rounded-lg">
            <BellIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold">Админ-панель</h1>
        </Link>
      </div>
      <nav className="flex-grow p-2 space-y-1">
        {adminNavItems.map(item => (
            <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${isActive ? activeClass : inactiveClass}`
                }
            >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
            </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${inactiveClass}`}>
            <HomeIcon className="h-5 w-5"/>
            <span>Вернуться в приложение</span>
        </Link>
      </div>
    </div>
  );
};
