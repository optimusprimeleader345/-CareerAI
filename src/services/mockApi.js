/**
 * Mock API Service for CareerAI
 * Simulates backend interaction for Authentication and Payments.
 * In a real product, these would be calls to Supabase/Firebase and Stripe/Razorpay.
 */

const STORAGE_KEYS = {
    USER: 'careerai_user_session',
    PAYMENTS: 'careerai_payments'
};

export const mockApi = {
    // ─── Authentication ──────────────────────────────────────────────────────
    login: async (email, password) => {
        await new Promise(r => setTimeout(r, 1000)); // Simulate net delay
        const user = {
            id: 'u_' + Math.random().toString(36).substr(2, 9),
            email: email,
            name: email.split('@')[0],
            avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
            isPro: false,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        return user;
    },

    logout: () => {
        localStorage.removeItem(STORAGE_KEYS.USER);
    },

    getCurrentUser: () => {
        const saved = localStorage.getItem(STORAGE_KEYS.USER);
        return saved ? JSON.parse(saved) : null;
    },

    // ─── Payments ────────────────────────────────────────────────────────────
    processPayment: async (userId, planId, amount) => {
        await new Promise(r => setTimeout(r, 2000)); // Simulate gateway processing

        // Mock success
        const payment = {
            id: 'pay_' + Math.random().toString(36).substr(2, 9),
            userId,
            planId,
            amount,
            status: 'success',
            date: new Date().toISOString()
        };

        // Update user to Pro in local storage
        const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
        if (user && user.id === userId) {
            user.isPro = true;
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        }

        return payment;
    }
};
