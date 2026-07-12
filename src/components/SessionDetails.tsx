import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, SKILL_CATEGORIES } from '../context/AppContext';
import type { Session } from '../types';
import { ArrowLeft, MapPin, Globe, Coins, Calendar, Clock, CreditCard, ChevronRight, Check } from 'lucide-react';

// UPI Deep Link Generator function from technical specs
export function generateUPILink(
  vpa: string,
  name: string,
  amount: number,
  refId: string,
  sessionTitle: string
): string | null {
  const vpaRegex = /^[\w.\-_]+@[\w.\-_]+$/;
  if (!vpaRegex.test(vpa)) {
    console.error("Invalid Virtual Payment Address formatting");
    return null;
  }

  const cleanName = encodeURIComponent(name.substring(0, 50).trim());
  const cleanNote = encodeURIComponent(`Fee for ${sessionTitle.substring(0, 50).trim()}`);
  const formattedAmount = amount.toFixed(2);

  // Construct NPCI-compliant deep link
  return `upi://pay?pa=${vpa}&pn=${cleanName}&am=${formattedAmount}&cu=INR&tr=${refId}&tn=${cleanNote}`;
}

interface SessionDetailsProps {
  session: Session;
  onBack: () => void;
}

export const SessionDetails: React.FC<SessionDetailsProps> = ({ session, onBack }) => {
  const { t, i18n } = useTranslation();
  const { currentUser, bookSession, users } = useApp();

  const [showConfirmOverlay, setShowConfirmOverlay] = useState(false);
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [refId] = useState(() => `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);

  const categoryInfo = SKILL_CATEGORIES.find(c => c.id === session.category);
  const hostUserProfile = users.find(u => u.id === session.hostId);
  const isBooked = session.attendees.includes(currentUser.id);

  // Generate VPA and UPI Link for Paid session
  const payeeVPA = session.hostVpa || 'payee@upi';
  const upiLink = generateUPILink(
    payeeVPA,
    session.hostName,
    session.price,
    refId,
    session.title
  );

  const handleBookClick = () => {
    if (session.costType === 'paid') {
      // Trigger UPI flow for paid Rupees sessions
      setShowUPIModal(true);
    } else {
      // Show booking confirmation overlay for free/credits session
      setShowConfirmOverlay(true);
    }
  };

  const handleConfirmBooking = () => {
    if (isBookingSubmitting) return; // Anti-double-click guard
    setIsBookingSubmitting(true);

    // Simulated short mobile connection latency (1s) to show overlay loading state
    setTimeout(() => {
      const success = bookSession(session.id);
      setIsBookingSubmitting(false);
      setShowConfirmOverlay(false);
      if (success) {
        onBack(); // Return to feed on success
      }
    }, 1000);
  };

  const handleUPIConfirmPayment = () => {
    if (isBookingSubmitting) return;
    setIsBookingSubmitting(true);

    setTimeout(() => {
      // Books session after UPI payment confirmation
      const success = bookSession(session.id);
      setIsBookingSubmitting(false);
      setShowUPIModal(false);
      if (success) {
        onBack();
      }
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-in relative">
      
      {/* Back Navigation Row */}
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t('common.back')}</span>
      </button>

      {/* Main Details Sheet */}
      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
        
        {/* Banner with Pastel Color matching category */}
        <div className="h-28 bg-gradient-to-r from-teal-50/50 to-emerald-50/50 dark:from-teal-950/20 dark:to-emerald-950/20 p-6 flex items-end">
          <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${categoryInfo?.color}`}>
            {categoryInfo ? (i18n.language === 'hi' ? categoryInfo.labelHi : categoryInfo.labelEn) : ''}
          </span>
        </div>

        <div className="p-6 space-y-6">
          {/* Header Title & Specs */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{session.title}</h1>
            
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Calendar className="h-4.5 w-4.5 text-teal-500" />
                <span>{session.date}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4.5 w-4.5 text-teal-500" />
                <span>{session.time}</span>
              </div>
              <div className="flex items-center gap-1">
                {session.mode === 'online' ? (
                  <>
                    <Globe className="h-4.5 w-4.5 text-teal-500" />
                    <span>{t('common.online')}</span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-4.5 w-4.5 text-teal-500" />
                    <span>{t('common.offline')}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Description Outline */}
          <div className="border-t border-gray-150 pt-5 dark:border-gray-800 space-y-2">
            <h3 className="font-bold text-gray-950 dark:text-white">{t('session.details')}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {session.description}
            </p>
          </div>

          {/* Host Information */}
          <div className="border-t border-gray-150 pt-5 dark:border-gray-800 space-y-3">
            <h3 className="font-bold text-gray-950 dark:text-white">{t('session.about_host')}</h3>
            
            <div className="flex items-start gap-3 rounded-2xl bg-gray-50 dark:bg-gray-850 p-4 border border-gray-100 dark:border-gray-800">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 font-extrabold text-lg">
                {session.hostName[0]}
              </div>
              
              <div className="space-y-1">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                  {session.hostName}
                </h4>
                {hostUserProfile?.bioText && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                    "{hostUserProfile.bioText}"
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Model & Fixed CTA Area */}
          <div className="border-t border-gray-150 pt-6 dark:border-gray-800 flex items-center justify-between gap-4">
            
            {/* Price Box */}
            <div>
              <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">
                Session Cost
              </span>
              <div className="mt-1 flex items-center gap-1 text-lg font-extrabold text-gray-900 dark:text-white">
                {session.costType === 'free' ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {t('common.free')}
                  </span>
                ) : session.costType === 'coins' ? (
                  <div className="flex items-center gap-1 text-amber-500">
                    <Coins className="h-5 w-5" />
                    <span>{session.price} {t('currency.credits')}</span>
                  </div>
                ) : (
                  <span className="text-teal-600 dark:text-teal-400">
                    ₹{session.price}
                  </span>
                )}
              </div>
            </div>

            {/* CTA action button */}
            {isBooked ? (
              <div className="flex items-center gap-1.5 rounded-2xl bg-teal-50 px-6 py-3.5 text-sm font-bold text-teal-600 dark:bg-teal-950/20 dark:text-teal-400 border border-teal-100 dark:border-teal-900/40">
                <Check className="h-4.5 w-4.5" />
                <span>{t('session.booked')}</span>
              </div>
            ) : (
              <button
                onClick={handleBookClick}
                className="rounded-2xl bg-teal-500 hover:bg-teal-600 text-white px-8 py-3.5 text-sm font-bold shadow-md shadow-teal-500/20 active:scale-95 transition-all flex items-center gap-1"
              >
                <span>{t('session.book_now')}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}

          </div>

        </div>

      </div>

      {/* ================= BOOKING CONFIRMATION OVERLAY ================= */}
      {showConfirmOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 animate-scale-up">
            
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              {t('session.booking_confirm')}
            </h2>
            
            <p className="text-sm text-gray-650 dark:text-gray-400 mb-6">
              {t('session.booking_confirm_text', {
                title: session.title,
                price: session.costType === 'free' 
                  ? t('common.free') 
                  : session.costType === 'coins' 
                    ? `${session.price} ${t('currency.credits')}` 
                    : `₹${session.price}`
              })}
            </p>

            {/* Confirmation CTAs */}
            <div className="flex items-center gap-3">
              <button
                disabled={isBookingSubmitting}
                onClick={handleConfirmBooking}
                className="flex-1 rounded-2xl bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white py-3.5 font-bold shadow-md shadow-teal-500/20 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
              >
                {isBookingSubmitting && (
                  <div className="h-4.5 w-4.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                <span>{t('common.confirm')}</span>
              </button>
              
              <button
                disabled={isBookingSubmitting}
                onClick={() => setShowConfirmOverlay(false)}
                className="px-6 py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 font-bold dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
              >
                {t('common.cancel')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= UPI DEEP PAYMENT MODAL (DESKTOP SCAN SIMULATOR) ================= */}
      {showUPIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900 animate-scale-up space-y-5">
            
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  <span>{t('upi.title')}</span>
                </h2>
                <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 tracking-wide uppercase mt-1 block">
                  Reference: {refId}
                </span>
              </div>
            </div>

            {/* Simulated Desktop QR Code & Details */}
            <div className="space-y-4">
              
              {/* QR Image API rendering the actual upi:// URI */}
              {upiLink && (
                <div className="flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border dark:border-gray-850">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`}
                    alt="UPI QR Code"
                    className="h-44 w-44 rounded-xl border border-white dark:border-gray-900 bg-white"
                  />
                  <p className="mt-3 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 text-center max-w-[280px]">
                    {t('upi.scan_instruction')}
                  </p>
                </div>
              )}

              {/* VPA Info Sheet */}
              <div className="space-y-2 text-xs border-t dark:border-gray-800 pt-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">{t('upi.vpa_label')}</span>
                  <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{payeeVPA}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">{t('upi.amount_label')}</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{session.price.toFixed(2)}</span>
                </div>
                {/* Mobile Intent Deep Link Trigger */}
                <div className="pt-2">
                  <a
                    href={upiLink || '#'}
                    className="block w-full text-center rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400 py-2.5 font-bold border border-teal-200/50 dark:border-teal-900/35 text-xs active:scale-98 transition-all"
                  >
                    Launch UPI Mobile App Direct Link
                  </a>
                </div>
              </div>

            </div>

            {/* Confirmation action */}
            <div className="flex items-center gap-3 border-t border-gray-50 dark:border-gray-800 pt-4">
              <button
                disabled={isBookingSubmitting}
                onClick={handleUPIConfirmPayment}
                className="flex-1 rounded-2xl bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white py-3 font-bold shadow-md shadow-teal-500/20 active:scale-95 transition-all text-center flex items-center justify-center gap-2 text-sm"
              >
                {isBookingSubmitting && (
                  <div className="h-4.5 w-4.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                <span>{t('upi.confirm_btn')}</span>
              </button>
              
              <button
                disabled={isBookingSubmitting}
                onClick={() => setShowUPIModal(false)}
                className="px-5 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 font-bold dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                {t('common.cancel')}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
