import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheckIcon, StarIcon, BanIcon, UserIcon, FlagIcon, BugAntIcon, BadgeIcon } from '../../components/icons';
import { supabase } from '../../utils/supabase';
import { Spinner } from '../../components/Spinner';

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
    const [stats, setStats] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const { count: users, error: usersError } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
            const { count: verification, error: verError } = await supabase.from('requests').select('*', { count: 'exact', head: true }).eq('type', 'verification').eq('status', 'pending');
            const { count: premium, error: premError } = await supabase.from('requests').select('*', { count: 'exact', head: true }).eq('type', 'premium').eq('status', 'pending');
            const { count: badges, error: badgeError } = await supabase.from('requests').select('*', { count: 'exact', head: true }).eq('type', 'badge').eq('status', 'pending');
            const { count: reports, error: reportsError } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending');
            const { count: appeals, error: appealsError } = await supabase.from('appeals').select('*', { count: 'exact', head: true }).eq('status', 'pending');
            const { count: tickets, error: ticketsError } = await supabase.from('support_tickets').select('*', { count: 'exact', head: true }).eq('status', 'pending');

            if(usersError || verError || premError || badgeError || reportsError || appealsError || ticketsError) {
                console.error('Error fetching stats');
            } else {
                setStats({
                    users: users || 0,
                    verification: verification || 0,
                    premium: premium || 0,
                    badges: badges || 0,
                    reports: reports || 0,
                    appeals: appeals || 0,
                    tickets: tickets || 0,
                });
            }
            setLoading(false);
        };
        fetchStats();
    }, []);

    if (loading) return <div className="h-full flex items-center justify-center"><Spinner /></div>

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Панель Администратора</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Всего пользователей" count={stats.users} icon={UserIcon} link="/admin/users" color="bg-sky-500" />
                <StatCard title="Ожидают верификации" count={stats.verification} icon={ShieldCheckIcon} link="/admin/verification" color="bg-blue-500" />
                <StatCard title="Запросы Premium" count={stats.premium} icon={StarIcon} link="/admin/premium" color="bg-fuchsia-500" />
                <StatCard title="Запросы значков" count={stats.badges} icon={BadgeIcon} link="/admin/badges" color="bg-indigo-500" />
                <StatCard title="Новые жалобы" count={stats.reports} icon={FlagIcon} link="/admin/reports" color="bg-red-500" />
                <StatCard title="Апелляции" count={stats.appeals} icon={BanIcon} link="/admin/appeals" color="bg-yellow-500" />
                <StatCard title="Тикеты поддержки" count={stats.tickets} icon={BugAntIcon} link="/admin/tickets" color="bg-green-500" />
            </div>

            <div className="mt-12 bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h2 className="text-xl font-bold mb-4">Быстрые действия</h2>
                <p className="text-slate-400">Добро пожаловать, Администратор. Используйте боковое меню для навигации по панелям управления. У вас есть задачи, требующие внимания.</p>
            </div>
        </div>
    );
};
