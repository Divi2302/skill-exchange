import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, removeNotification, language } = useApp();

  return (
    <div className="fixed top-4 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 space-y-2 px-4">
      {notifications.map(notif => (
        <ToastItem
          key={notif.id}
          id={notif.id}
          type={notif.type}
          message={language === 'hi' ? notif.messageHi : notif.messageEn}
          onClose={removeNotification}
        />
      ))}
    </div>
  );
};

interface ToastItemProps {
  id: string;
  type: 'success' | 'alert';
  message: string;
  onClose: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ id, type, message, onClose }) => {
  // Auto-dismiss after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-2xl p-4 shadow-xl border animate-slide-down transition-colors ${
        type === 'success'
          ? 'bg-teal-50 border-teal-200 text-teal-800 dark:bg-teal-950 dark:border-teal-900 dark:text-teal-200'
          : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-900 dark:text-red-200'
      }`}
    >
      <div className="flex items-start gap-2">
        {type === 'success' ? (
          <CheckCircle2 className="h-5 w-5 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-red-650 dark:text-red-400 mt-0.5 shrink-0" />
        )}
        <p className="text-xs sm:text-sm font-semibold">{message}</p>
      </div>

      <button
        onClick={() => onClose(id)}
        className="rounded-lg p-0.5 hover:bg-black/5 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
