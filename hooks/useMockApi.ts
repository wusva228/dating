import { useState } from 'react';
import { User, Gender, Zodiac, BadgeType, VerificationRequest, PremiumRequest, BanAppeal, Report, SupportTicket, BadgeRequest } from '../types';

const ADMIN_USER_ID = 7264453091;
const LOGGED_IN_USER_ID = 10; 

const initialUsers: User[] = [
    { id: 1, telegramUsername: 'alex_d', name: 'Алекс', age: 24, gender: Gender.Male, height: 180, zodiac: Zodiac.Aries, eyeColor: 'Голубые', photos: ['https://i.pravatar.cc/500?img=1'], bio: 'Люблю походы и детективные романы. Ищу партнера для приключений.', isPremium: true, badges: [BadgeType.Premium, BadgeType.Verified], location: { lat: 55.7558, lng: 37.6173 }, isBanned: false },
    { id: 2, telegramUsername: 'mia_k', name: 'Мия', age: 22, gender: Gender.Female, height: 165, zodiac: Zodiac.Taurus, eyeColor: 'Карие', photos: ['https://i.pravatar.cc/500?img=2'], bio: 'Художница и ценительница кофе. Мой язык любви — это делиться плейлистами.', isPremium: false, badges: [BadgeType.Verified], location: { lat: 55.76, lng: 37.62 }, isBanned: false },
    { id: 3, telegramUsername: 'chloe_b', name: 'Хлоя', age: 26, gender: Gender.Female, height: 170, zodiac: Zodiac.Gemini, eyeColor: 'Зеленые', photos: ['https://i.pravatar.cc/500?img=3'], bio: 'Технарь и гурман. Давай построим шалаш и посмотрим научную фантастику.', isPremium: true, badges: [BadgeType.Premium, BadgeType.Blogger], location: { lat: 55.765, lng: 37.61 }, isBanned: false },
    { id: 4, telegramUsername: 'liam_p', name: 'Лиам', age: 28, gender: Gender.Male, height: 185, zodiac: Zodiac.Cancer, eyeColor: 'Ореховые', photos: ['https://i.pravatar.cc/500?img=4'], bio: 'Музыкант и папа собаки. Свободно владею сарказмом и цитатами из фильмов.', isPremium: false, badges: [], location: { lat: 55.745, lng: 37.60 }, isBanned: false },
    { id: 5, telegramUsername: 'sofia_r', name: 'София', age: 23, gender: Gender.Female, height: 162, zodiac: Zodiac.Leo, eyeColor: 'Карие', photos: ['https://i.pravatar.cc/500?img=5'], bio: 'Путешественница с целью увидеть все континенты. Осталась только Антарктида!', isPremium: false, badges: [BadgeType.Verified], location: { lat: 55.77, lng: 37.59 }, isBanned: false },
    { id: 6, telegramUsername: 'noah_g', name: 'Ноа', age: 25, gender: Gender.Male, height: 178, zodiac: Zodiac.Virgo, eyeColor: 'Голубые', photos: ['https://i.pravatar.cc/500?img=6'], bio: 'Фитнес-тренер и начинающий шеф-повар. Вероятно, я могу поднять больше тебя.', isPremium: true, badges: [BadgeType.Premium, BadgeType.Streamer], location: { lat: 55.75, lng: 37.58 }, isBanned: false },
    { id: 7, telegramUsername: 'isabella_m', name: 'Изабелла', age: 21, gender: Gender.Female, height: 168, zodiac: Zodiac.Libra, eyeColor: 'Зеленые', photos: ['https://i.pravatar.cc/500?img=7'], bio: 'Студентка юрфака днем, астроном-любитель ночью.', isPremium: false, badges: [], isBanned: true, banReason: 'Неподобающий контент в профиле.' },
    { id: 8, telegramUsername: 'jayden_s', name: 'Джейден', age: 27, gender: Gender.NonBinary, height: 175, zodiac: Zodiac.Scorpio, eyeColor: 'Карие', photos: ['https://i.pravatar.cc/500?img=8'], bio: 'Дизайнер и родитель растений. Моя квартира медленно превращается в джунгли.', isPremium: false, badges: [BadgeType.Media], isBanned: false },
    { id: ADMIN_USER_ID, telegramUsername: 'vusva_dev', name: 'Вусва', age: 21, gender: Gender.Male, height: 190, zodiac: Zodiac.Scorpio, eyeColor: 'Темные', photos: ['https://i.pravatar.cc/500?img=9'], bio: 'Создатель этой вселенной.', isPremium: true, badges: [BadgeType.Sheikh, BadgeType.Premium, BadgeType.Verified], location: { lat: 55.751244, lng: 37.618423 }, isBanned: false },
    { id: LOGGED_IN_USER_ID, telegramUsername: 'luna_moon', name: 'Луна', age: 19, gender: Gender.Female, height: 168, zodiac: Zodiac.Pisces, eyeColor: 'Фиалковые', photos: ['https://i.pravatar.cc/500?img=10'], bio: 'Просто ищу свою половинку в этом огромном мире. ✨', isPremium: false, badges: [], location: { lat: 55.752, lng: 37.62 }, isBanned: false }
];

export const useMockApi = () => {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [currentUser, setCurrentUser] = useState<User>(users.find(u => u.id === LOGGED_IN_USER_ID)!);
    const [swipedIds, setSwipedIds] = useState<Set<number>>(new Set([LOGGED_IN_USER_ID]));
    const [likes, setLikes] = useState<Map<number, Set<number>>>(new Map([
        [1, new Set([LOGGED_IN_USER_ID, 3])],
        [4, new Set([LOGGED_IN_USER_ID])],
        [6, new Set([LOGGED_IN_USER_ID])],
        [5, new Set([LOGGED_IN_USER_ID])],
    ]));

    // Admin-related states
    const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([
        { id: 1, userId: 4, userName: 'Лиам', userPhoto: 'https://i.pravatar.cc/400?img=4', status: 'pending' },
    ]);
    const [premiumRequests, setPremiumRequests] = useState<PremiumRequest[]>([
        { id: 1, userId: 5, userName: 'София', status: 'pending' },
    ]);
    const [banAppeals, setBanAppeals] = useState<BanAppeal[]>([
        { id: 1, userId: 7, userName: 'Изабелла', reason: 'Мое био было шуткой, я не хотела никого обидеть. Я его обновила.', status: 'pending' },
    ]);
    const [badgeRequests, setBadgeRequests] = useState<BadgeRequest[]>([
        { id: 1, userId: 8, userName: 'Джейден', badge: BadgeType.Media, status: 'pending' }
    ]);
    const [reports, setReports] = useState<Report[]>([
        { id: 1, reporterId: 2, reporterName: 'Мия', reportedUserId: 7, reportedUserName: 'Изабелла', reason: 'Оскорбительное описание в профиле.', status: 'pending' }
    ]);
    const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([
        { id: 1, userId: 4, userName: 'Лиам', message: 'Не могу загрузить новую фотографию, выдает ошибку. Помогите, пожалуйста.', status: 'pending' }
    ]);

    // User functions
    const getUsersToSwipe = () => users.filter(u => !swipedIds.has(u.id) && !u.isBanned && u.id !== currentUser.id);
    const swipe = (userId: number, direction: 'left' | 'right' | 'super') => {
        setSwipedIds(prev => new Set(prev).add(userId));
        if (direction === 'right' || direction === 'super') {
            const myLikes = likes.get(currentUser.id) || new Set();
            myLikes.add(userId);
            setLikes(new Map(likes.set(currentUser.id, myLikes)));
        }
    };
    const getUsersWhoLikedMe = () => users.filter(u => likes.get(u.id)?.has(currentUser.id));
    const requestPremium = () => {
        if (!premiumRequests.some(r => r.userId === currentUser.id && r.status === 'pending')) {
             setPremiumRequests(prev => [...prev, {id: Date.now(), userId: currentUser.id, userName: currentUser.name, status: 'pending' }]);
        }
    };
    const requestVerification = () => {
        if (!verificationRequests.some(r => r.userId === currentUser.id && r.status === 'pending')) {
             setVerificationRequests(prev => [...prev, {id: Date.now(), userId: currentUser.id, userName: currentUser.name, userPhoto: currentUser.photos[0], status: 'pending'}]);
        }
    };
    const requestBadge = (badge: BadgeType) => {
        if (!badgeRequests.some(r => r.userId === currentUser.id && r.badge === badge && r.status === 'pending')) {
             setBadgeRequests(prev => [...prev, {id: Date.now(), userId: currentUser.id, userName: currentUser.name, badge, status: 'pending'}]);
        }
    };
    const createReport = (reportedUserId: number, reason: string) => {
        const reportedUser = users.find(u => u.id === reportedUserId);
        if(reportedUser) {
            setReports(prev => [...prev, {id: Date.now(), reporterId: currentUser.id, reporterName: currentUser.name, reportedUserId, reportedUserName: reportedUser.name, reason, status: 'pending'}]);
        }
    };
    const createSupportTicket = (message: string) => {
        setSupportTickets(prev => [...prev, {id: Date.now(), userId: currentUser.id, userName: currentUser.name, message, status: 'pending'}]);
    };
    
    // Admin functions
    const updateUser = (userId: number, updateFn: (user: User) => User) => {
        setUsers(prev => prev.map(u => u.id === userId ? updateFn(u) : u));
        if (userId === currentUser.id) {
            setCurrentUser(prev => updateFn(prev));
        }
    };
    const approvePremium = (requestId: number) => {
        const request = premiumRequests.find(r => r.id === requestId);
        if(!request) return;
        updateUser(request.userId, u => ({...u, isPremium: true, badges: [...u.badges.filter(b => b !== BadgeType.Premium), BadgeType.Premium]}));
        setPremiumRequests(prev => prev.map(r => r.id === requestId ? {...r, status: 'approved'} : r));
    };
    const approveVerification = (requestId: number) => {
        const request = verificationRequests.find(r => r.id === requestId);
        if(!request) return;
        updateUser(request.userId, u => ({...u, badges: [...u.badges.filter(b => b !== BadgeType.Verified), BadgeType.Verified]}));
        setVerificationRequests(prev => prev.map(r => r.id === requestId ? {...r, status: 'approved'} : r));
    };
    const approveBadge = (requestId: number) => {
        const request = badgeRequests.find(r => r.id === requestId);
        if(!request) return;
        updateUser(request.userId, u => ({...u, badges: [...u.badges.filter(b => b !== request.badge), request.badge]}));
        setBadgeRequests(prev => prev.map(r => r.id === requestId ? {...r, status: 'approved'} : r));
    };
    const rejectRequest = (id: number, type: 'premium' | 'verification' | 'badge') => {
        if(type === 'premium') setPremiumRequests(prev => prev.map(r => r.id === id ? {...r, status: 'rejected'} : r));
        if(type === 'verification') setVerificationRequests(prev => prev.map(r => r.id === id ? {...r, status: 'rejected'} : r));
        if(type === 'badge') setBadgeRequests(prev => prev.map(r => r.id === id ? {...r, status: 'rejected'} : r));
    };
    const resolveAppeal = (appealId: number, unban: boolean) => {
        const appeal = banAppeals.find(a => a.id === appealId);
        if(!appeal) return;
        if(unban) {
            updateUser(appeal.userId, u => ({...u, isBanned: false, banReason: undefined}));
        }
        setBanAppeals(prev => prev.map(a => a.id === appealId ? {...a, status: 'resolved'} : a));
    };
    const resolveReport = (reportId: number) => {
        setReports(prev => prev.map(r => r.id === reportId ? {...r, status: 'resolved'} : r));
    };
    const resolveTicket = (ticketId: number) => {
        setSupportTickets(prev => prev.map(t => t.id === ticketId ? {...t, status: 'resolved'} : t));
    };
    const banUser = (userId: number, reason: string) => {
        updateUser(userId, u => ({...u, isBanned: true, banReason: reason}));
    };
    const addBadgeToUser = (userId: number, badge: BadgeType) => {
        updateUser(userId, u => ({...u, badges: u.badges.includes(badge) ? u.badges : [...u.badges, badge]}));
    };

    return {
        users, currentUser, ADMIN_USER_ID, getUsersToSwipe, swipe, getUsersWhoLikedMe, requestPremium, requestVerification, requestBadge, createReport, createSupportTicket,
        // Admin
        verificationRequests, premiumRequests, banAppeals, badgeRequests, reports, supportTickets,
        approvePremium, approveVerification, approveBadge, rejectRequest, resolveAppeal, resolveReport, resolveTicket, banUser, addBadgeToUser,
    };
};

export type MockApi = ReturnType<typeof useMockApi>;
