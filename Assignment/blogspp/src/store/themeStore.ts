import { create } from 'zustand';

interface ThemeState {
    isDarkMode: boolean;
    toggleTheme: () => void;
    setTheme: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
    isDarkMode: typeof window !== 'undefined' ? localStorage.getItem('theme') === 'dark' : false,
    toggleTheme: () => set((state) => {
        const newTheme = !state.isDarkMode;
        if (typeof window !== 'undefined') {
            localStorage.setItem('theme', newTheme ? 'dark' : 'light');
        }
        return { isDarkMode: newTheme };
    }),
    setTheme: (isDark: boolean) => set(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        }
        return { isDarkMode: isDark };
    }),
}));
