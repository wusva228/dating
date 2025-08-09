import React, { useState } from 'react';
import { useApi } from '../../contexts/ApiContext';
import { User, BadgeType } from '../../types';
import { Modal } from '../../components/Modal';
import { BanIcon, BadgeIcon } from '../../components/icons';
import { Badge } from '../../components/Badge';

export const ManageUsers: React.FC = () => {
    const { users, banUser, addBadgeToUser } = useApi();
    const [isBanModalOpen, setBanModalOpen] = useState(false);
    const [isBadgeModalOpen, setBadgeModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [banReason, setBanReason] = useState('');

    const openBanModal = (user: User) => {
        setSelectedUser(user);
        setBanModalOpen(true);
    };

    const openBadgeModal = (user: User) => {
        setSelectedUser(user);
        setBadgeModalOpen(true);
    };

    const handleBanUser = () => {
        if (selectedUser && banReason) {
            banUser(selectedUser.id, banReason);
            setBanModalOpen(false);
            setBanReason('');
            setSelectedUser(null);
        }
    };

    const handleAddBadge = (badge: BadgeType) => {
        if(selectedUser) {
            addBadgeToUser(selectedUser.id, badge);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Управление пользователями</h1>
            <div className="bg-slate-800 rounded-xl overflow-x-auto shadow-lg">
                <table className="min-w-full text-left">
                    <thead className="bg-slate-700/50">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-slate-300">Пользователь</th>
                            <th className="p-4 text-sm font-semibold text-slate-300">Статус</th>
                            <th className="p-4 text-sm font-semibold text-slate-300">Значки</th>
                            <th className="p-4 text-sm font-semibold text-slate-300">Действия</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-slate-800/50">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <img src={user.photos[0]} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                        <div>
                                            <p className="font-bold">{user.name}</p>
                                            <p className="text-sm text-slate-400">@{user.telegramUsername}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4">
                                    {user.isBanned ? (
                                        <span className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded-full">Забанен</span>
                                    ) : user.isPremium ? (
                                        <span className="px-2 py-1 text-xs font-semibold text-white bg-purple-500 rounded-full">Premium</span>
                                    ) : (
                                        <span className="px-2 py-1 text-xs font-semibold text-slate-300 bg-slate-600 rounded-full">Стандарт</span>
                                    )}
                                </td>
                                <td className="p-4">
                                    <div className="flex flex-wrap gap-1 max-w-xs">
                                        {user.badges.map(b => <Badge key={b} type={b}/>)}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        <button onClick={() => openBanModal(user)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-slate-700 rounded-md transition-colors" title="Забанить пользователя">
                                            <BanIcon className="w-5 h-5"/>
                                        </button>
                                         <button onClick={() => openBadgeModal(user)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-slate-700 rounded-md transition-colors" title="Добавить значок">
                                            <BadgeIcon className="w-5 h-5"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isBanModalOpen} onClose={() => setBanModalOpen(false)} title={`Забанить ${selectedUser?.name}`}>
                <p className="text-slate-300 mb-4">Пожалуйста, укажите причину бана. Пользователь увидит эту причину.</p>
                <textarea 
                    value={banReason}
                    onChange={e => setBanReason(e.target.value)}
                    className="w-full bg-slate-700 p-2 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                    placeholder="Причина бана..."
                    rows={3}
                />
                <button onClick={handleBanUser} className="w-full mt-4 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Подтвердить бан
                </button>
            </Modal>
             <Modal isOpen={isBadgeModalOpen} onClose={() => setBadgeModalOpen(false)} title={`Добавить значок для ${selectedUser?.name}`}>
                <p className="text-slate-300 mb-4">Выберите значок, который хотите выдать пользователю. Уже имеющиеся значки нельзя выдать повторно.</p>
                <div className="grid grid-cols-2 gap-2">
                    {Object.values(BadgeType).map(badge => {
                        const hasBadge = selectedUser?.badges.includes(badge);
                        return (
                            <button key={badge} onClick={() => handleAddBadge(badge)} disabled={hasBadge} className="p-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                <Badge type={badge} />
                            </button>
                        );
                    })}
                </div>
            </Modal>
        </div>
    );
};
