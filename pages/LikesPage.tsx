import React from 'react';
import { useApi } from '../contexts/ApiContext';
import { Link } from 'react-router-dom';
import { StarIcon, HeartIcon } from '../components/icons';
import { Badge } from '../components/Badge';

export const LikesPage: React.FC = () => {
  const { currentUser, getUsersWhoLikedMe } = useApi();
  const likers = getUsersWhoLikedMe();

  const displayedLikers = currentUser.isPremium ? likers : likers.slice(0, 3);
  const hiddenCount = likers.length - displayedLikers.length;

  return (
    <div className="min-h-screen text-white p-4 pb-24">
      <h1 className="text-3xl font-bold mb-2">Кто тебя лайкнул</h1>
      <p className="text-slate-400 mb-6">{currentUser.isPremium ? 'У тебя полный доступ ко всем, кто тебя лайкнул.' : 'Купи Premium, чтобы увидеть всех, кто тебя лайкнул.'}</p>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {displayedLikers.map(user => (
          <div key={user.id} className="relative aspect-[3/4] rounded-xl overflow-hidden group shadow-lg">
            <img src={user.photos[0]} alt={user.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-0 p-3 text-white">
              <p className="font-bold text-lg drop-shadow-md">{user.name}, {user.age}</p>
               <div className="flex flex-wrap gap-1 mt-1">
                  {user.badges.slice(0, 1).map((badge) => (
                    <Badge key={badge} type={badge} className="text-xs px-1.5 py-0.5" />
                  ))}
                </div>
            </div>
          </div>
        ))}
        {hiddenCount > 0 && (
          <Link to="/profile" className="relative aspect-[3/4] rounded-xl overflow-hidden group flex flex-col items-center justify-center bg-slate-800 border-2 border-dashed border-slate-600 hover:border-fuchsia-500 transition-colors hover:shadow-xl hover:shadow-fuchsia-500/20">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <div className="relative text-center p-4 z-10">
              <StarIcon className="w-12 h-12 text-yellow-400 mx-auto" />
              <p className="font-bold text-lg mt-2">Увидеть еще {hiddenCount}</p>
              <p className="text-sm text-slate-300">Купить Premium</p>
            </div>
          </Link>
        )}
      </div>

      {likers.length === 0 && (
        <div className="text-center text-slate-400 mt-20">
          <HeartIcon className="w-16 h-16 mx-auto text-slate-600" />
          <h2 className="text-2xl font-bold mt-4">Пока что лайков нет</h2>
          <p className="mt-2">Продолжай свайпать, чтобы получить больше лайков!</p>
        </div>
      )}
    </div>
  );
};
