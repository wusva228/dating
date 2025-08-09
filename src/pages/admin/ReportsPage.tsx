import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import { BanIcon } from '../../components/icons';
import { Report } from '../../types';
import { Spinner } from '../../components/Spinner';

export const ReportsPage: React.FC = () => {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchReports = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('reports')
            .select('*, reporter:reporter_id (full_name), reported:reported_id (full_name)')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Ошибка загрузки жалоб:", error);
            alert("Ошибка загрузки жалоб");
        } else {
            setReports(data as any);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);
    
    const handleResolve = async (reportId: number) => {
        const { error } = await supabase.from('reports').update({ status: 'resolved' }).eq('id', reportId);
        if (error) alert('Ошибка: ' + error.message);
        else fetchReports();
    };

    const handleBan = async (reportedId: number, reason: string) => {
        const { error } = await supabase.from('profiles').update({ is_banned: true, ban_reason: `Жалоба: ${reason}` }).eq('telegram_id', reportedId);
        if (error) alert('Ошибка бана: ' + error.message);
        else alert('Пользователь забанен.');
    };

    if (loading) return <div className="h-full flex items-center justify-center"><Spinner /></div>;

    return(
        <div>
            <h1 className="text-3xl font-bold">Жалобы пользователей</h1>
            <p className="text-slate-400 mt-1 mb-6">Просмотр жалоб, отправленных пользователями друг на друга.</p>
             {reports.length > 0 ? (
                <div className="space-y-4">
                    {reports.map(report => (
                        <div key={report.id} className="bg-slate-800 p-4 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-bold text-red-400">Жалоба от: {report.reporter.full_name} (ID: {report.reporter_id})</p>
                                    <p className="font-semibold text-white">На пользователя: {report.reported.full_name} (ID: {report.reported_id})</p>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => handleBan(report.reported_id, report.reason)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors flex items-center gap-2">
                                        <BanIcon className="w-4 h-4" /> Забанить
                                    </button>
                                    <button onClick={() => handleResolve(report.id)} className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                        Отметить как решенную
                                    </button>
                                </div>
                            </div>
                            <div className="mt-4 p-3 bg-slate-700/50 rounded-md">
                                <p className="text-sm font-semibold text-slate-300">Причина жалобы:</p>
                                <p className="text-sm text-slate-300 italic">"{report.reason}"</p>
                            </div>
                        </div>
                    ))}
                </div>
             ) : (
                <div className="text-center py-16 bg-slate-800 rounded-xl">
                    <p className="text-slate-400">Нет ожидающих жалоб.</p>
                </div>
             )}
        </div>
    )
}
