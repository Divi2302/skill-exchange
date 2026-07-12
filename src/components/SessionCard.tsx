import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Session } from '../types';
import { useApp, SKILL_CATEGORIES } from '../context/AppContext';
import { MapPin, Globe, Coins } from 'lucide-react';

const CATEGORY_IMAGES: Record<string, string> = {
  cooking: '/images/cooking.png',
  stitching: '/images/stitching.png',
  coding: '/images/coding.png',
  music: '/images/music.png',
  farming: '/images/farming.png',
  art: '/images/art.png',
};

interface SessionCardProps {
  session: Session;
  onOpenDetails: (session: Session) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onOpenDetails }) => {
  const { t, i18n } = useTranslation();
  const { currentUser } = useApp();

  const categoryInfo = SKILL_CATEGORIES.find(c => c.id === session.category);
  const isBooked = session.attendees.includes(currentUser.id);
  const imageUrl = CATEGORY_IMAGES[session.category] || null;

  return (
    <div
      onClick={() => onOpenDetails(session)}
      className="group flex flex-col h-[320px] w-full cursor-pointer overflow-hidden rounded-2xl border border-gray-150 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-teal-500/20 transition-all duration-300 dark:border-gray-800 dark:bg-gray-900 active:scale-98"
    >
      
      {/* Category Indicator Area with Image */}
      <div className="relative h-32 w-full overflow-hidden bg-gradient-to-br from-teal-50 to-gray-50 dark:from-teal-950/20 dark:to-gray-900">
        {imageUrl ? (
          <>
            <img 
              src={imageUrl} 
              alt={session.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/10" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/10 to-teal-600/5" />
        )}

        <span className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-sm backdrop-blur-md ${
          imageUrl ? 'bg-white/95 text-gray-800 dark:bg-gray-905/95 dark:text-gray-200' : categoryInfo?.color
        }`}>
          {categoryInfo ? (i18n.language === 'hi' ? categoryInfo.labelHi : categoryInfo.labelEn) : ''}
        </span>
        
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white drop-shadow-md">
            <div className="h-5 w-5 rounded-full bg-teal-500 text-white flex items-center justify-center font-extrabold text-[9px] uppercase border border-white/20">
              {session.hostName.charAt(0)}
            </div>
            <span>{t('session.host_by', { name: session.hostName })}</span>
          </span>
        </div>
      </div>

      {/* Main Details Area */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          {/* Title - Truncated */}
          <h3 className="font-bold text-gray-900 line-clamp-1 group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-400 transition-colors text-sm sm:text-base">
            {session.title}
          </h3>
          
          {/* Description - Truncated */}
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
            {session.description}
          </p>
        </div>

        {/* Info & Badges */}
        <div className="mt-3 space-y-2">
          
          {/* Meta specs row */}
          <div className="flex items-center justify-between text-xs text-gray-450 dark:text-gray-400">
            <span className="truncate">{session.date} • {session.time}</span>
            <div className="flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300">
              {session.mode === 'online' ? (
                <>
                  <Globe className="h-3.5 w-3.5 text-teal-500" />
                  <span>{t('common.online')}</span>
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5 text-teal-500" />
                  <span className="max-w-[70px] truncate">{session.mode}</span>
                </>
              )}
            </div>
          </div>

          {/* Price & Booking status row */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 dark:border-gray-800">
            
            {/* Price Badge */}
            <div className="flex items-center gap-1 font-bold text-gray-800 dark:text-white">
              {session.costType === 'free' ? (
                <span className="text-emerald-600 dark:text-emerald-400 text-xs tracking-wider uppercase">
                  {t('common.free')}
                </span>
              ) : session.costType === 'coins' ? (
                <div className="flex items-center gap-0.5 text-xs text-amber-600 dark:text-amber-400">
                  <Coins className="h-3.5 w-3.5" />
                  <span>{session.price} {t('currency.credits')}</span>
                </div>
              ) : (
                <span className="text-xs text-teal-600 dark:text-teal-400">
                  ₹{session.price}
                </span>
              )}
            </div>

            {/* Booked Indicator Badge */}
            {isBooked ? (
              <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
                {t('session.booked')}
              </span>
            ) : (
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-0.5">
                {t('session.book_now')} &rarr;
              </span>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

