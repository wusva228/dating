import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import { UserProfile, Gender, Zodiac } from '../types';
import { Spinner } from '../components/Spinner';
import { hapticNotification } from '../utils/telegram';
import Widget from '@uploadcare/react-widget';

export const EditProfilePage: React.FC = () => {
    const { profile, setProfile } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState<Partial<UserProfile>>({});
    const [loading, setLoading] = useState(false);
    
    const UPLOADCARE_PUBLIC_KEY = import.meta.env.VITE_UPLOADCARE_PUBLIC_KEY;

    useEffect(() => {
        if (profile) {
            setFormData({
                full_name: profile.full_name,
                age: profile.age,
                gender: profile.gender,
                height: profile.height,
                zodiac: profile.zodiac,
                eye_color: profile.eye_color,
                bio: profile.bio,
                photos: profile.photos,
            });
        }
    }, [profile]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoUpload = (fileInfo: any) => {
        if(fileInfo.cdnUrl) {
            const newPhotos = [...(formData.photos || []), fileInfo.cdnUrl];
            setFormData(prev => ({...prev, photos: newPhotos}));
        }
    };

    const removePhoto = (photoUrl: string) => {
        const newPhotos = formData.photos?.filter(p => p !== photoUrl);
        setFormData(prev => ({...prev, photos: newPhotos}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile) return;
        setLoading(true);

        const { error } = await supabase
            .from('profiles')
            .update({
                full_name: formData.full_name,
                age: formData.age,
                gender: formData.gender,
                height: formData.height,
                zodiac: formData.zodiac,
                eye_color: formData.eye_color,
                bio: formData.bio,
                photos: formData.photos,
            })
            .eq('id', profile.id)
            .select()
            .single();

        setLoading(false);
        if (error) {
            alert('Ошибка при обновлении профиля: ' + error.message);
            hapticNotification('error');
        } else {
            // Update profile in context
            setProfile(prev => prev ? { ...prev, ...formData } as UserProfile : null);
            alert('Профиль успешно обновлен!');
            hapticNotification('success');
            navigate('/profile');
        }
    };
    
    if (!profile) return <div className="p-4"><Spinner/></div>;

    return (
        <div className="min-h-screen text-white p-4 pb-24">
            <h1 className="text-3xl font-bold mb-6">Редактировать профиль</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="full_name" className="block text-sm font-medium text-slate-300">Имя</label>
                    <input type="text" name="full_name" value={formData.full_name || ''} onChange={handleChange} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500"/>
                </div>
                <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-slate-300">О себе</label>
                    <textarea name="bio" value={formData.bio || ''} onChange={handleChange} rows={4} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500"/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="age" className="block text-sm font-medium text-slate-300">Возраст</label>
                        <input type="number" name="age" value={formData.age || ''} onChange={handleChange} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500"/>
                    </div>
                     <div>
                        <label htmlFor="height" className="block text-sm font-medium text-slate-300">Рост (см)</label>
                        <input type="number" name="height" value={formData.height || ''} onChange={handleChange} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500"/>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-slate-300">Пол</label>
                        <select name="gender" value={formData.gender || ''} onChange={handleChange} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500">
                            {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="zodiac" className="block text-sm font-medium text-slate-300">Знак зодиака</label>
                        <select name="zodiac" value={formData.zodiac || ''} onChange={handleChange} className="mt-1 block w-full bg-slate-800 border border-slate-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-fuchsia-500 focus:border-fuchsia-500">
                             {Object.values(Zodiac).map(z => <option key={z} value={z}>{z}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <p className="block text-sm font-medium text-slate-300 mb-2">Фотографии</p>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        {formData.photos?.map(photo => (
                            <div key={photo} className="relative aspect-square">
                                <img src={photo} alt="profile" className="w-full h-full object-cover rounded-md"/>
                                <button type="button" onClick={() => removePhoto(photo)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                     <label className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-md cursor-pointer">
                        <Widget 
                            publicKey={UPLOADCARE_PUBLIC_KEY} 
                            onChange={handlePhotoUpload} 
                            locale='ru'
                            tabs='file camera url'
                            previewStep={true}
                            clearable
                        />
                     </label>
                </div>
                
                <div className="flex justify-end gap-4 pt-4">
                    <button type="button" onClick={() => navigate('/profile')} className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">Отмена</button>
                    <button type="submit" disabled={loading} className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:opacity-50">
                        {loading ? <Spinner /> : 'Сохранить'}
                    </button>
                </div>
            </form>
        </div>
    );
};
