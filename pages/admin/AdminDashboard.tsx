import React from 'react';
import { useApi } from '../../contexts/ApiContext';
import { Link } from 'react-router-dom';
import { ShieldCheckIcon, StarIcon, BanIcon, UserIcon, FlagIcon, BugAntIcon, BadgeIcon } from '../../components/icons';

interface StatCardProps {
    title: string;
    count: number;
    icon: React.ElementType;
    link: string;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, count, icon: Icon, link, color }) => (
    <Link to={link} className="bg-slate-800 p-6 rounded-xl hover:bg-slate-700/80 transition-all duration-200 flex items-start justify-between shadow-lg hover:shadow-fuchsia-500/10 hover:-translate-y-1">
        <div>
            <p className="text-slate-400 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold mt-1">{count}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="w-6 h-6 text-white"/>
        </div>
    </Link>
);


export const AdminDashboard: React.FC = () => {
    const { 
        verificationRequests, 
        premiumRequests, 
        banAppeals, 
        users, 
        badgeRequests, 
        reports, 
        supportTickets 
    } = useApi();
    
    const getPendingCount = (items: {status: string}[]) => items.filter(r => r.status === 'pending').length;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Панель Администратора</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Всего пользователей" count={users.length} icon={UserIcon} link="/admin/users" color="bg-sky-500" />
                <StatCard title="Ожидают верификации" count={getPendingCount(verificationRequests)} icon={ShieldCheckIcon} link="/admin/verification" color="bg-blue-500" />
                <StatCard title="Запросы Premium" count={getPendingCount(premiumRequests)} icon={StarIcon} link="/admin/premium" color="bg-fuchsia-500" />
                <StatCard title="Запросы значков" count={getPendingCount(badgeRequests)} icon={BadgeIcon} link="/admin/badges" color="bg-indigo-500" />
                <StatCard title="Новые жалобы" count={getPendingCount(reports)} icon={FlagIcon} link="/admin/reports" color="bg-red-500" />
                <StatCard title="Апелляции" count={getPendingCount(banAppeals)} icon={BanIcon} link="/admin/appeals" color="bg-yellow-500" />
                <StatCard title="Тикеты поддержки" count={getPendingCount(supportTickets)} icon={BugAntIcon} link="/admin/tickets" color="bg-green-500" />
            </div>

            <div className="mt-12 bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h2 className="text-xl font-bold mb-4">Быстрые действия</h2>
                <p className="text-slate-400">Добро пожаловать, Администратор. Используйте боковое меню для навигации по панелям управления. У вас есть задачи, требующие внимания.</p>
            </div>
        </div>
    );
};
