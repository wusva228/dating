import React from 'react';
import { useApi } from '../../contexts/ApiContext';
import { BanIcon } from '../../components/icons';

export const ReportsPage: React.FC = () => {
    const { reports, resolveReport, banUser } = useApi();
    const pendingReports = reports.filter(r => r.status === 'pending');

    return(
        <div>
            <h1 className="text-3xl font-bold">Жалобы пользователей</h1>
            <p className="text-slate-400 mt-1 mb-6">Просмотр жалоб, отправленных пользователями друг на друга.</p>
             {pendingReports.length > 0 ? (
                <div className="space-y-4">
                    {pendingReports.map(report => (
                        <div key={report.id} className="bg-slate-800 p-4 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-bold text-red-400">Жалоба от: {report.reporterName} (ID: {report.reporterId})</p>
                                    <p className="font-semibold text-white">На пользователя: {report.reportedUserName} (ID: {report.reportedUserId})</p>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => banUser(report.reportedUserId, `Жалоба от пользователя: ${report.reason}`)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors flex items-center gap-2">
                                        <BanIcon className="w-4 h-4" /> Забанить
                                    </button>
                                    <button onClick={() => resolveReport(report.id)} className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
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
