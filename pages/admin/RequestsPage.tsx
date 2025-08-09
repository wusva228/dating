import React from 'react';
import { PremiumRequest, VerificationRequest, BadgeRequest, BadgeType } from '../../types';
import { useApi } from '../../contexts/ApiContext';
import { Badge } from '../../components/Badge';

type RequestItem = (PremiumRequest | VerificationRequest | BadgeRequest) & { userName: string, userPhoto?: string };

interface RequestsPageProps<T extends RequestItem> {
    title: string;
    description: string;
    requests: T[];
    onApprove: (id: number) => void;
    onReject: (id: number) => void;
    renderDetails?: (request: T) => React.ReactNode;
}

export function RequestsPage<T extends RequestItem>({ title, description, requests, onApprove, onReject, renderDetails }: RequestsPageProps<T>) {
    const pendingRequests = requests.filter(r => r.status === 'pending');

    return (
        <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-slate-400 mt-1 mb-6">{description}</p>
            
            {pendingRequests.length > 0 ? (
                <div className="space-y-4">
                    {pendingRequests.map(request => (
                        <div key={request.id} className="bg-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {request.userPhoto && <img src={request.userPhoto} alt={request.userName} className="w-12 h-12 rounded-full object-cover"/>}
                                <div>
                                    <p className="font-bold">{request.userName}</p>
                                    <p className="text-sm text-slate-400">User ID: {request.userId}</p>
                                    {renderDetails && renderDetails(request)}
                                </div>
                            </div>
                            <div className="flex gap-2 self-end sm:self-center">
                                <button onClick={() => onApprove(request.id)} className="bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                    Одобрить
                                </button>
                                <button onClick={() => onReject(request.id)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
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

export const PremiumRequestsPage: React.FC = () => {
    const { premiumRequests, approvePremium, rejectRequest } = useApi();
    return (
        <RequestsPage
            title="Запросы Premium"
            description="Просмотр и одобрение запросов пользователей на Premium-подписку."
            requests={premiumRequests}
            onApprove={approvePremium}
            onReject={(id) => rejectRequest(id, 'premium')}
        />
    );
};

export const VerificationRequestsPage: React.FC = () => {
    const { verificationRequests, approveVerification, rejectRequest } = useApi();
    return (
        <RequestsPage
            title="Запросы на верификацию возраста"
            description="Проверьте фото пользователей для выдачи значка 'Возраст подтвержден'."
            requests={verificationRequests}
            onApprove={approveVerification}
            onReject={(id) => rejectRequest(id, 'verification')}
        />
    );
};

export const BadgeRequestsPage: React.FC = () => {
    const { badgeRequests, approveBadge, rejectRequest } = useApi();
    return (
        <RequestsPage
            title="Запросы на значки"
            description="Просмотр и одобрение запросов пользователей на получение специальных значков."
            requests={badgeRequests}
            onApprove={approveBadge}
            onReject={(id) => rejectRequest(id, 'badge')}
            renderDetails={(request: BadgeRequest) => (
                <div className="mt-1">
                    <Badge type={request.badge} />
                </div>
            )}
        />
    );
};

export const AppealsPage: React.FC = () => {
    const { banAppeals, resolveAppeal } = useApi();
    const pendingAppeals = banAppeals.filter(a => a.status === 'pending');

    return(
        <div>
            <h1 className="text-3xl font-bold">Апелляции банов</h1>
            <p className="text-slate-400 mt-1 mb-6">Просмотр апелляций от забаненных пользователей.</p>
             {pendingAppeals.length > 0 ? (
                <div className="space-y-4">
                    {pendingAppeals.map(appeal => (
                        <div key={appeal.id} className="bg-slate-800 p-4 rounded-xl">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-bold">{appeal.userName}</p>
                                    <p className="text-sm text-slate-400">User ID: {appeal.userId}</p>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => resolveAppeal(appeal.id, true)} className="bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                                        Одобрить (Разбанить)
                                    </button>
                                    <button onClick={() => resolveAppeal(appeal.id, false)} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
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
    )
}
