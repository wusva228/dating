// This declares the Telegram object on the window, making it available to TypeScript
// It's useful to have this in a central place.
declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
        };
        ready: () => void;
        expand: () => void;
        isExpanded: boolean;
        viewportHeight: number;
        initData: string;
        initDataUnsafe: {
          query_id?: string;
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
            is_premium?: boolean;
            photo_url?: string;
          };
          auth_date: string;
          hash: string;
        };
        themeParams: Record<string, any>;
        colorScheme: 'light' | 'dark';
      };
    };
  }
}

// A mock Telegram object for development in a browser where window.Telegram is not available
const mockTelegram = {
    WebApp: {
        HapticFeedback: {
            impactOccurred: (style: string) => console.log(`Haptic impact: ${style}`),
            notificationOccurred: (type: string) => console.log(`Haptic notification: ${type}`),
        },
        ready: () => console.log('Telegram WebApp is ready (mock).'),
        expand: () => console.log('WebApp expanded (mock).'),
        initDataUnsafe: {
            user: {
                id: 12345678, // Default mock user id
                first_name: 'Mock',
                last_name: 'User',
                username: 'mock_user',
                photo_url: 'https://i.pravatar.cc/500?img=12'
            },
            auth_date: new Date().getTime().toString(),
            hash: 'mock_hash_string'
        }
    }
};

// Safely get the Telegram WebApp object
const getTelegram = () => {
    if (typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp) {
        return window.Telegram.WebApp;
    }
    // Return a mock object for development in browser
    return mockTelegram.WebApp;
}

export const tg = getTelegram();

/**
 * Triggers a haptic feedback impact.
 * @param style 'light', 'medium', 'heavy', 'rigid', or 'soft'
 */
export const hapticImpact = (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'light') => {
    try {
        tg.HapticFeedback.impactOccurred(style);
    } catch (e) {
        // console.error("Haptic feedback (impact) failed", e);
    }
};

/**
 * Triggers a haptic feedback notification.
 * @param type 'error', 'success', or 'warning'
 */
export const hapticNotification = (type: 'error' | 'success' | 'warning') => {
    try {
        tg.HapticFeedback.notificationOccurred(type);
    } catch (e) {
        // console.error("Haptic feedback (notification) failed", e);
    }
};

/**
 * Informs the Telegram client that the Mini App is ready to be displayed.
 */
export const tgReady = () => {
    try {
        tg.ready();
    } catch (e) {
        console.error("Telegram.WebApp.ready() failed", e);
    }
}

/**
 * Returns the user data from Telegram.
 */
export const getTelegramUser = () => {
    try {
        return tg.initDataUnsafe.user;
    } catch (e) {
        console.error("Failed to get Telegram user data", e);
        return mockTelegram.WebApp.initDataUnsafe.user;
    }
}