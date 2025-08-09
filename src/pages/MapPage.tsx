import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { StarIcon } from '../components/icons';
import L from 'leaflet';
import { UserProfile } from '../types';
import { supabase } from '../utils/supabase';
import { Spinner } from '../components/Spinner';

const customIcon = (photoUrl: string) => {
    return L.divIcon({
        html: `<div class="w-12 h-12 rounded-full bg-cover bg-center border-2 border-fuchsia-500 shadow-lg" style="background-image: url(${photoUrl})"></div>`,
        className: '',
        iconSize: [48, 48],
        iconAnchor: [24, 48],
        popupAnchor: [0, -48]
    });
};

const PremiumWall: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-6 text-white">
        <StarIcon className="w-16 h-16 text-yellow-400"/>
        <h2 className="text-2xl font-bold mt-4">Разблокируй Карту</h2>
        <p className="text-slate-300 mt-2 mb-6 max-w-sm">Смотри, кто находится поблизости, и находи людей вокруг себя. Эта функция доступна только для Premium-пользователей.</p>
        <Link to="/profile" className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-3 px-6 rounded-full transition-all transform hover:scale-105 shadow-lg hover:shadow-fuchsia-500/30">
            Купить Premium
        </Link>
    </div>
);


export const MapPage: React.FC = () => {
    const { profile } = useAuth();
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            if(!profile?.is_premium) {
                setLoading(false);
                return;
            }
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .not('location', 'is', null)
                .neq('id', profile.id);

            if (error) {
                console.error("Ошибка загрузки пользователей для карты:", error);
            } else {
                setUsers(data || []);
            }
            setLoading(false);
        };
        fetchUsers();
    }, [profile]);
    
    if (loading) {
        return <div className="h-screen w-screen bg-slate-900 flex items-center justify-center"><Spinner /></div>;
    }

    if (!profile?.is_premium) {
        return (
            <div className="h-screen w-screen bg-slate-900">
                <PremiumWall />
            </div>
        );
    }

    const defaultCenter: L.LatLngExpression = profile?.location ? [profile.location.lat, profile.location.lng] : [55.751244, 37.618423];

    return (
        <div className="h-screen w-screen relative">
             <MapContainer center={defaultCenter} zoom={11} scrollWheelZoom={true} className="h-full w-full bg-slate-900">
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                {users.map(user => (
                    user.location &&
                    <Marker key={user.id} position={[user.location.lat, user.location.lng]} icon={customIcon(user.photos[0] || '')}>
                        <Popup>
                            <div className="text-slate-100 font-sans">
                               <p className="font-bold text-base">{user.full_name}, {user.age}</p>
                               <button className="mt-2 w-full bg-fuchsia-600 text-white text-sm py-1 px-2 rounded hover:bg-fuchsia-500 transition-colors">
                                   Смотреть профиль
                               </button>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/50 to-transparent z-10 pointer-events-none">
                <h1 className="text-2xl font-bold text-center text-white drop-shadow-lg">Найти поблизости</h1>
            </div>
        </div>
    );
};
