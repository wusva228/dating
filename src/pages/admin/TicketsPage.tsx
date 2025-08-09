import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import { SupportTicket } from '../../types';
import { Spinner } from '../../components/Spinner';


export const TicketsPage: React.FC = () => {
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);

     const fetchTickets = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('support_tickets')
            .select('*, profiles (full_name)')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Ошибка загрузки тикетов:", error);
            alert("Ошибка загрузки тикетов");
        } else {
            setTickets(data as any);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);
    
    const handleResolve = async (ticketId: number) => {
        const { error } = await supabase.from('support_tickets').update({ status: 'resolved' }).eq('id', ticketId);
        if (error) alert('Ошибка: ' + error.message);
        else fetchTickets();
    };

    if (loading) return <div className="h-full flex items-center justify-center"><Spinner /></div>;

    return(
        <div>
            <h1 className="text-3xl font-bold">Тикеты в поддержку</h1>
            <p className="text-slate-400 mt-1 mb-6">Просмотр обращений от пользователей в службу поддержки.</p>
             {tickets.length > 0 ? (
                <div className="space-y-4">
                    {tickets.map(ticket => (
                        <div key={ticket.id} className="bg-slate-800 p-4 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-bold">{ticket.profiles.full_name}</p>
                                    <p className="text-sm text-slate-400">User ID: {ticket.user_id}</p>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => handleResolve(ticket.id)} className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                        Отметить как решенный
                                    </button>
                                </div>
                            </div>
                            <div className="mt-4 p-3 bg-slate-700/50 rounded-md">
                                <p className="text-sm font-semibold text-slate-300">Сообщение:</p>
                                <p className="text-sm text-slate-300 italic">"{ticket.message}"</p>
                            </div>
                        </div>
                    ))}
                </div>
             ) : (
                <div className="text-center py-16 bg-slate-800 rounded-xl">
                    <p className="text-slate-400">Нет ожидающих тикетов.</p>
                </div>
             )}
        </div>
    )
}
