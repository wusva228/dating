import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { StarIcon, ShieldCheckIcon, BanIcon, PlusCircleIcon, BugAntIcon, PencilIcon } from '../components/icons';
import { BadgeType } from '../types';
import { hapticNotification } from '../utils/telegram';
import { supabase } from '../utils/supabase';
import { Link } from 'react-router-dom';
import { Spinner } from '../components/Spinner';

const requestableBadges = [BadgeType.Blogger, BadgeType.Media, BadgeType.Streamer, BadgeType.Sheikh];

const CameraVerification: React.FC<{onClose: () => void; onVerify: () => void}> = ({onClose, onVerify}) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                setStream(stream);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            })
            .catch(err => {
                console.error("Ошибка доступа к камере: ", err);
                alert("Не удалось получить доступ к камере. Проверьте разрешения в браузере.");
                onClose();
            });

        return () => {
            stream?.getTracks().forEach(track => track.stop());
        };
    }, [onClose]);

    const handleVerify = () => {
        onVerify();
        onClose();
    }

    return (
        <div>
            <p className="text-slate-300 mb-4">Разместите лицо в центре рамки и не двигайтесь. Это симуляция визуальной проверки для демо-целей.</p>
            <div className="bg-slate-700 rounded-lg overflow-hidden aspect-video mb-4">
                {stream ? <video ref={videoRef} autoPlay className="w-full h-full object-cover"></video> : <div className="flex items-center justify-center h-full"><p>Включаю камеру...</p></div>}
            </div>
            <button 
                onClick={handleVerify}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                Отправить на проверку
            </button>
        </div>
    );
};


export const ProfilePage: React.FC = () => {
  const { profile } = useAuth();
  const [isPremiumModalOpen, setPremiumModalOpen] = useState(false);
  const [isVerifyModalOpen, setVerifyModalOpen] = useState(false);
  const [isBadgeModalOpen, setBadgeModalOpen] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  
  const sendRequest = async (type: 'premium' | 'verification' | 'badge', badge_type?: BadgeType) => {
      if(!profile) return;
      const { error } = await supabase.from('requests').insert({
          user_id: profile.telegram_id,
          type: type,
          badge_type: badge_type
      });
      if (error) {
          alert('Ошибка отправки запроса: ' + error.message);
          hapticNotification('error');
      } else {
          alert('Ваш запрос отправлен администратору!');
          hapticNotification('success');
      }
  }

  const handleRequestPremium = () => {
    sendRequest('premium');
    setPremiumModalOpen(false);
  }
  
  const handleRequestVerification = () => {
    sendRequest('verification');
  }

  const handleRequestBadge = (badge: BadgeType) => {
    sendRequest('badge', badge);
    setBadgeModalOpen(false);
  }
  
  const handleSupportTicket = async () => {
      if(!supportMessage.trim() || !profile) return;
      
      const { error } = await supabase.from('support_tickets').insert({
          user_id: profile.telegram_id,
          message: supportMessage,
      });

      if (error) {
           alert('Ошибка отправки: ' + error.message);
           hapticNotification('error');
      } else {
           setSupportModalOpen(false);
           setSupportMessage('');
           alert('Ваше обращение в поддержку отправлено.');
           hapticNotification('success');
      }
  }
  
  if (!profile) return <div className="h-screen flex items-center justify-center"><Spinner /></div>;
  
  if(profile.is_banned) {
      return (
         <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-center p-4">
            <BanIcon className="w-16 h-16 text-red-500"/>
            <h1 className="text-3xl font-bold mt-4 text-white">Вы заблокированы</h1>
            <p className="text-slate-300 mt-2">Причина: <span className="font-semibold text-white">{profile.ban_reason}</span></p>
            <p className="text-slate-400 mt-4 max-w-md">Если вы считаете, что это ошибка, вы можете подать апелляцию. Она будет рассмотрена администратором.</p>
            <button className="mt-6 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-full transition-colors">
                Подать апелляцию
            </button>
        </div>
      )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-24">
      <div className="relative h-64">
        <img src={profile.photos[0] || ''} alt={profile.full_name || ''} className="w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
        <div className="absolute bottom-[-50px] left-1/2 -translate-x-1/2 z-10">
            <div className="w-32 h-32 rounded-full border-4 border-slate-900 bg-slate-700 overflow-hidden shadow-lg">
                <img src={profile.photos[0] || ''} alt={profile.full_name || ''} className="w-full h-full object-cover" />
            </div>
        </div>
        <Link to="/profile/edit" className="absolute top-4 right-4 z-20 p-2.5 bg-black/40 rounded-full text-white/80 hover:text-white hover:bg-black/60 transition-colors" title="Редактировать профиль">
            <PencilIcon className="w-5 h-5" />
        </Link>
      </div>

      <div className="pt-20 text-center px-4">
        <h1 className="text-3xl font-bold">{profile.full_name}, {profile.age}</h1>
        <p className="text-slate-400">@{profile.username}</p>
        <div className="flex flex-wrap gap-2 justify-center mt-4">
            {profile.badges?.map(badge => <Badge key={badge} type={badge} />)}
        </div>
        <p className="text-slate-300 max-w-xl mx-auto mt-4">{profile.bio}</p>
      </div>
      
      <div className="mt-8 mx-4 p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-4">
        {!profile.is_premium && (
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg shadow-lg">
                <div>
                    <h3 className="font-bold text-lg flex items-center gap-2"><StarIcon className="w-6 h-6"/> Получить Premium</h3>
                    <p className="text-sm opacity-90">Разблокируй все фичи!</p>
                </div>
                <button onClick={() => setPremiumModalOpen(true)} className="bg-white text-fuchsia-600 font-bold py-2 px-4 rounded-md text-sm hover:bg-slate-200 transition-transform hover:scale-105">Апгрейд</button>
            </div>
        )}
        {!profile.badges?.includes(BadgeType.Verified) && (
            <div className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                <div>
                    <h3 className="font-bold text-lg flex items-center gap-2"><ShieldCheckIcon className="w-6 h-6"/> Подтверди возраст</h3>
                    <p className="text-sm text-slate-300">Получи значок и доверие.</p>
                </div>
                <button onClick={() => setVerifyModalOpen(true)} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md text-sm hover:bg-blue-500 transition-transform hover:scale-105">Начать</button>
            </div>
        )}
         <div className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
            <div>
                <h3 className="font-bold text-lg flex items-center gap-2"><PlusCircleIcon className="w-6 h-6"/> Запросить значок</h3>
                <p className="text-sm text-slate-300">Получи особый статус.</p>
            </div>
            <button onClick={() => setBadgeModalOpen(true)} className="bg-sky-600 text-white font-bold py-2 px-4 rounded-md text-sm hover:bg-sky-500 transition-transform hover:scale-105">Запросить</button>
        </div>
         <div className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
            <div>
                <h3 className="font-bold text-lg flex items-center gap-2"><BugAntIcon className="w-6 h-6"/> Поддержка</h3>
                <p className="text-sm text-slate-300">Возникли проблемы? Напиши нам.</p>
            </div>
            <button onClick={() => setSupportModalOpen(true)} className="bg-green-600 text-white font-bold py-2 px-4 rounded-md text-sm hover:bg-green-500 transition-transform hover:scale-105">Написать</button>
        </div>
      </div>

      <Modal isOpen={isPremiumModalOpen} onClose={() => setPremiumModalOpen(false)} title="Апгрейд до Premium">
         <p className="text-slate-300 mb-4">После нажатия кнопки администратору будет отправлен запрос. Он свяжется с вами для проведения оплаты.</p>
         <button onClick={handleRequestPremium} className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-lg hover:shadow-fuchsia-500/30">
            Отправить запрос на Premium
         </button>
      </Modal>

      <Modal isOpen={isVerifyModalOpen} onClose={() => setVerifyModalOpen(false)} title="Подтверждение возраста">
        <CameraVerification onClose={() => setVerifyModalOpen(false)} onVerify={handleRequestVerification}/>
      </Modal>

      <Modal isOpen={isBadgeModalOpen} onClose={() => setBadgeModalOpen(false)} title="Запросить значок">
         <p className="text-slate-300 mb-4">Выберите значок, который вы хотите получить. Ваша заявка будет рассмотрена администратором.</p>
         <div className="space-y-2">
            {requestableBadges.map(badge => (
                <button key={badge} onClick={() => handleRequestBadge(badge) } className="w-full p-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-left transition-colors">
                    <Badge type={badge}/>
                </button>
            ))}
         </div>
      </Modal>

       <Modal isOpen={isSupportModalOpen} onClose={() => setSupportModalOpen(false)} title="Обращение в поддержку">
         <p className="text-slate-300 mb-4">Опишите вашу проблему, и мы постараемся помочь как можно скорее.</p>
         <textarea 
            value={supportMessage}
            onChange={(e) => setSupportMessage(e.target.value)}
            rows={4}
            className="w-full bg-slate-700 p-2 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
            placeholder="Ваше сообщение..."
         />
         <button onClick={handleSupportTicket} className="w-full mt-4 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
            Отправить
         </button>
      </Modal>
    </div>
  );
};
