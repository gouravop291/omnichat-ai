import React, { useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';
import type { Theme } from '@/types';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useChatStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  const themes: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
    { value: 'system', label: 'System', icon: <Monitor className="w-4 h-4" /> },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-dark-100 dark:bg-dark-800 rounded-lg">
      {themes.map((t) => (
        <button
          key={t.value}
          onClick={() => setTheme(t.value)}
          title={t.label}
          className={`p-1.5 rounded-md transition-all duration-200 ${
            theme === t.value
              ? 'bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm'
              : 'text-dark-500 dark:text-dark-400 hover:text-dark-900 dark:hover:text-dark-100'
          }`}
        >
          {t.icon}
        </button>
      ))}
    </div>
  );
};
