import React from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { Sun, Moon, Globe, Wifi, WifiOff, Coins, RefreshCw } from 'lucide-react';

interface HeaderProps {
  currentTab: 'explore' | 'create' | 'profile' | 'hub';
  setTab: (tab: 'explore' | 'create' | 'profile' | 'hub') => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setTab }) => {
  const { t } = useTranslation();
  const {
    currentUser,
    theme,
    language,
    isOnline,
    syncQueue,
    isSyncing,
    toggleTheme,
    toggleLanguage,
    toggleSimulatedOffline,
    triggerManualSync
  } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/80 dark:border-gray-800 dark:bg-gray-950/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setTab('explore')}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-white font-extrabold shadow-md shadow-teal-500/20">
              H
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white sm:block hidden">
              Hunar <span className="text-teal-600 dark:text-teal-400">Exchange</span>
            </span>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setTab('explore')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                currentTab === 'explore'
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
              }`}
            >
              {t('common.explore')}
            </button>
            <button
              onClick={() => setTab('create')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                currentTab === 'create'
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
              }`}
            >
              {t('common.create')}
            </button>
            <button
              onClick={() => setTab('hub')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                currentTab === 'hub'
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
              }`}
            >
              {t('common.hub')}
            </button>
            <button
              onClick={() => setTab('profile')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                currentTab === 'profile'
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
              }`}
            >
              {t('common.profile')}
            </button>
          </nav>

          {/* User & Settings Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Coins Display */}
            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30">
              <Coins className="h-4 w-4 text-amber-500 animate-pulse" />
              <span>
                {t('credit.balance_display', { balance: currentUser.coins })}
              </span>
            </div>

            {/* Network Simulator Toggle */}
            <button
              onClick={toggleSimulatedOffline}
              title={isOnline ? t('common.online_mode') : t('common.offline_mode')}
              className={`relative flex items-center justify-center p-2 rounded-xl border transition-all ${
                isOnline
                  ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:border-green-900/40 dark:text-green-400'
                  : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400'
              }`}
            >
              {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4 animate-bounce" />}
              {syncQueue.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {syncQueue.length}
                </span>
              )}
            </button>

            {/* Manual Sync Trigger (when pending actions exist) */}
            {syncQueue.length > 0 && isOnline && (
              <button
                onClick={triggerManualSync}
                disabled={isSyncing}
                title={t('common.syncing')}
                className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            )}

            {/* Language Selector */}
            <button
              onClick={toggleLanguage}
              className="flex items-center justify-center gap-1 p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 dark:text-gray-300 text-xs sm:text-sm font-medium"
              title="Change Language / भाषा बदलें"
            >
              <Globe className="h-4 w-4" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 dark:text-gray-300"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
