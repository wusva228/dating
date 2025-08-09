import React, { useMemo, useState } from 'react';
import TinderCard from 'react-tinder-card';
import { useApi } from '../contexts/ApiContext';
import { UserCard } from '../components/UserCard';
import { CloseIcon, HeartIcon, SuperlikeIcon, FlagIcon } from '../components/icons';
import { User } from '../types';
import { hapticImpact, hapticNotification } from '../utils/telegram';
import { Modal } from '../components/Modal';

type TinderCardApi = {
  swipe(dir: 'left' | 'right' | 'up' | 'down'): Promise<void>;
  restoreCard(): Promise<void>;
};

export const SwipePage: React.FC = () => {
  const { getUsersToSwipe, swipe, currentUser, createReport } = useApi();
  const [usersToSwipe, setUsersToSwipe] = useState(getUsersToSwipe());
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [userToReport, setUserToReport] = useState<User | null>(null);
  const [reportReason, setReportReason] = useState('');
  
  const childRefs = useMemo(() =>
      Array(usersToSwipe.length).fill(0).map(() => React.createRef<TinderCardApi>()),
    [usersToSwipe.length]
  );

  const onSwipe = (direction: string, user: User) => {
    swipe(user.id, direction as any);
    hapticImpact('medium');
  };
  
  const onCardLeftScreen = (name: string) => {
    setUsersToSwipe(prev => prev.filter(u => u.name !== name));
  };

  const triggerSwipe = (direction: 'left' | 'right' | 'up') => {
      const userToSwipeIndex = usersToSwipe.length - 1;
      if (userToSwipeIndex >= 0) {
        childRefs[userToSwipeIndex].current?.swipe(direction);
      }
  };
  
  const openReportModal = () => {
      const userToSwipeIndex = usersToSwipe.length - 1;
      if (userToSwipeIndex >= 0) {
        setUserToReport(usersToSwipe[userToSwipeIndex]);
        setReportModalOpen(true);
      }
  };

  const handleReport = () => {
      if (userToReport && reportReason) {
          createReport(userToReport.id, reportReason);
          hapticNotification('success');
          alert(`Жалоба на пользователя ${userToReport.name} отправлена.`);
          setReportModalOpen(false);
          setReportReason('');
          setUserToReport(null);
          triggerSwipe('left'); // Automatically dismiss the reported user
      }
  };


  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <div className="relative flex-grow flex items-center justify-center p-4">
        {usersToSwipe.length > 0 ? (
          <div className="w-full h-[70vh] max-w-sm max-h-[75vh] relative">
            {usersToSwipe.map((user, index) => (
              <TinderCard
                ref={childRefs[index]}
                className="absolute"
                key={user.id}
                onSwipe={(dir) => onSwipe(dir, user)}
                onCardLeftScreen={() => onCardLeftScreen(user.name)}
                preventSwipe={['down']}
              >
                <UserCard user={user} />
              </TinderCard>
            ))}
             <button onClick={openReportModal} title="Пожаловаться на пользователя" className="absolute top-4 right-4 z-20 p-2 bg-black/40 rounded-full text-white/70 hover:text-white hover:bg-black/60 transition-colors">
                <FlagIcon className="w-6 h-6" />
            </button>
          </div>
        ) : (
          <div className="text-center text-slate-400">
            <h2 className="text-2xl font-bold text-white">На сегодня всё!</h2>
            <p className="mt-2">Ты просмотрел все доступные анкеты. Загляни попозже.</p>
          </div>
        )}
      </div>

      {usersToSwipe.length > 0 && (
          <div className="flex justify-center items-center gap-6 p-4 pb-24">
            <button onClick={() => triggerSwipe('left')} className="p-4 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-yellow-500/20">
              <CloseIcon className="w-8 h-8 text-yellow-400" />
            </button>
            <button 
                onClick={() => {
                    if (currentUser.isPremium) triggerSwipe('up');
                }} 
                className={`p-5 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-blue-500/20 ${!currentUser.isPremium && 'opacity-50 cursor-not-allowed'}`}
                disabled={!currentUser.isPremium}
                title={!currentUser.isPremium ? "Доступно для Premium-пользователей" : "Супер лайк"}
            >
              <SuperlikeIcon className="w-10 h-10 text-blue-400" />
            </button>
            <button onClick={() => triggerSwipe('right')} className="p-4 bg-slate-800 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-pink-500/20">
              <HeartIcon className="w-8 h-8 text-pink-500" />
            </button>
          </div>
      )}
      <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title={`Жалоба на ${userToReport?.name}`}>
          <p className="text-slate-300 mb-4">Пожалуйста, укажите причину жалобы. Администрация рассмотрит ваше обращение.</p>
          <textarea 
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full bg-slate-700 p-2 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
              placeholder="Причина жалобы..."
              rows={3}
          />
          <button onClick={handleReport} className="w-full mt-4 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              Отправить жалобу
          </button>
      </Modal>
    </div>
  );
};
