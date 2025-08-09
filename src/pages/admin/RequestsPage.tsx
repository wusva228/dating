import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import { Badge } from '../../components/Badge';
import { AnyRequest, BanAppeal, BadgeRequest, BadgeType } from '../../types';
import { Spinner } from '../../components/Spinner';

interface RequestsPageProps {
    title: string;
    description: string;
    fetchRequests: () => Promise<AnyRequest[] | null>;
    onApprove: (request: AnyRequest) => Promise<void>;
    onReject: (request: AnyRequest) => Promise<void>;
    renderDetails?: (request: any) => React.ReactNode;
}

export const GenericRequestsPage: React.FC<RequestsPageProps> = ({ title, description, fetchRequests, onApprove, onReject, renderDetails }) => {
    const [requests, setRequests] = useState<AnyRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const loadRequests = useCallback(async () => {
        setLoading(true);
        const data = await fetchRequests();
        if (data) {
            setRequests(data);
        }
        setLoading(false);
    }, [fetchRequests]);
    
    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handleApprove = async (request: AnyRequest) => {
        await onApprove(request);
        loadRequests();
    };

    const handleReject = async (request: AnyRequest) => {
        await onReject(request);
        loadRequests();
    };
    
    if (loading) return <div className="h-full flex items-center justify-center"><Spinner /></div>

    return (
        <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-slate-400 mt-1 mb-6">{description}</p>
            
            {requests.length > 0 ? (
                <div className="space-y-4">
                    {requests.map(request => (
                        <div key={request.id} className="bg-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {request.profiles.photos?.[0] && <img src={request.profiles.photos[0]} alt={request.profiles.full_name || ''} className="w-12 h-12 rounded-full object-cover"/>}
                                <div>
                                    <p className="font-bold">{request.profiles.full_name}</p>
                                    <p className="text-sm text-slate-400">User ID: {request.user_id}</p>
                                    {renderDetails && renderDetails(request)}
                                </div>
                            </div>
                            <div className="flex gap-2 self-end sm:self-center">
                                <button onClick={() => handleApprove(request)} className="bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                    Одобрить
                                </button>
                                <button onClick={() => handleReject(request)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                    Отклонить
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-slate-800 rounded-xl">
                    <p className="text-slate-400">Нет ожидающих запросов.</p>
                </div>
            )}
        </div>
    );
}

// Helper function to update request status
const updateRequestStatus = async (id: number, status: 'approved' | 'rejected') => {
    const { error } = await supabase.from('requests').update({ status }).eq('id', id);
    if (error) alert('Ошибка обновления статуса запроса: ' + error.message);
};

// Helper function to update user badges
const updateUserBadges = async (userId: number, badgeToAdd: BadgeType) => {
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('badges')
        .eq('telegram_id', userId)
        .single();

    if (profileError || !profile) {
        throw new Error('Не удалось найти профиль пользователя: ' + (profileError?.message || ''));
    }

    const currentBadges = profile.badges || [];
    if (!currentBadges.includes(badgeToAdd)) {
        const newBadges = [...currentBadges, badgeToAdd];
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ badges: newBadges })
            .eq('telegram_id', userId);
        
        if (updateError) {
            throw new Error('Ошибка обновления значков: ' + updateError.message);
        }
    }
}


export const PremiumRequestsPage: React.FC = () => {
    const fetcher = async () => {
        const { data, error } = await supabase.from('requests').select('*, profiles (full_name, username, photos)').eq('type', 'premium').eq('status', 'pending');
        if (error) { console.error(error); return null; }
        return data;
    };
    const approver = async (req: AnyRequest) => {
        const { error: profileError } = await supabase.from('profiles').update({ is_premium: true }).eq('telegram_id', req.user_id);
        if (profileError) { alert('Ошибка назначения Premium: ' + profileError.message); return; }
        try {
            await updateUserBadges(req.user_id, BadgeType.Premium);
        } catch (e: any) {
             alert(e.message); return;
        }
        await updateRequestStatus(req.id, 'approved');
    };
    return <GenericRequestsPage title="Запросы Premium" description="Одобрение запросов на Premium-подписку." fetchRequests={fetcher} onApprove={approver} onReject={(req) => updateRequestStatus(req.id, 'rejected')} />;
};

export const VerificationRequestsPage: React.FC = () => {
    const fetcher = async () => {
         const { data, error } = await supabase.from('requests').select('*, profiles (full_name, username, photos)').eq('type', 'verification').eq('status', 'pending');
         if (error) { console.error(error); return null; }
         return data;
    };
    const approver = async (req: AnyRequest) => {
        try {
            await updateUserBadges(req.user_id, BadgeType.Verified);
            await updateRequestStatus(req.id, 'approved');
        } catch(e: any) {
            alert(e.message);
        }
    };
    return <GenericRequestsPage title="Запросы на верификацию" description="Проверка пользователей для выдачи значка." fetchRequests={fetcher} onApprove={approver} onReject={(req) => updateRequestStatus(req.id, 'rejected')} />;
};

export const BadgeRequestsPage: React.FC = () => {
    const fetcher = async () => {
        const { data, error } = await supabase.from('requests').select('*, profiles (full_name, username, photos)').eq('type', 'badge').eq('status', 'pending');
        if (error) { console.error(error); return null; }
        return data;
    };
    const approver = async (req: BadgeRequest) => {
        try {
            await updateUserBadges(req.user_id, req.badge_type);
            await updateRequestStatus(req.id, 'approved');
        } catch(e: any) {
            alert(e.message);
        }
    };
     return <GenericRequestsPage title="Запросы на значки" description="Одобрение запросов на специальные значки." fetchRequests={fetcher} onApprove={approver} onReject={(req) => updateRequestStatus(req.id, 'rejected')} renderDetails={(req: BadgeRequest) => (
        <div className="mt-1"><Badge type={req.badge_type} /></div>
    )} />;
};

export const AppealsPage: React.FC = () => {
    const [appeals, setAppeals] = useState<BanAppeal[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAppeals = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('appeals')
            .select('*, profiles (full_name, username)')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Ошибка загрузки апелляций:", error);
        } else {
            setAppeals(data as any);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchAppeals();
    }, [fetchAppeals]);
    
    const handleResolve = async (appealId: number, unban: boolean) => {
        const appeal = appeals.find(a => a.id === appealId);
        if(!appeal) return;

        if (unban) {
            const { error: unbanError } = await supabase
                .from('profiles')
                .update({ is_banned: false, ban_reason: null })
                .eq('telegram_id', appeal.user_id);
            if (unbanError) {
                alert('Ошибка разбана: ' + unbanError.message);
                return;
            }
        }
        
        const { error } = await supabase.from('appeals').update({ status: 'resolved' }).eq('id', appeal.id);
        if (error) {
            alert('Ошибка обновления статуса апелляции: ' + error.message);
        } else {
            fetchAppeals();
        }
    };
    
    if (loading) return <div className="h-full flex items-center justify-center"><Spinner /></div>;

    return (
        <div>
            <h1 className="text-3xl font-bold">Апелляции банов</h1>
            <p className="text-slate-400 mt-1 mb-6">Просмотр апелляций от забаненных пользователей.</p>
             {appeals.length > 0 ? (
                <div className="space-y-4">
                    {appeals.map(appeal => (
                        <div key={appeal.id} className="bg-slate-800 p-4 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-bold">{appeal.profiles.full_name}</p>
                                    <p className="text-sm text-slate-400">User ID: {appeal.user_id}</p>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => handleResolve(appeal.id, true)} className="bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                        Одобрить (Разбанить)
                                    </button>
                                    <button onClick={() => handleResolve(appeal.id, false)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                        Отклонить апелляцию
                                    </button>
                                </div>
                            </div>
                            <div className="mt-4 p-3 bg-slate-700/50 rounded-md">
                                <p className="text-sm text-slate-300 italic">"{appeal.reason}"</p>
                            </div>
                        </div>
                    ))}
                </div>
             ) : (
                <div className="text-center py-16 bg-slate-800 rounded-xl">
                    <p className="text-slate-400">Нет ожидающих апелляций.</p>
                </div>
             )}
        </div>
    );
};
