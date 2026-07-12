import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, SKILL_CATEGORIES } from '../context/AppContext';
import type { SkillCategory, DeliveryMode, CostType } from '../types';
import { Calendar, Clock, BookOpen, Map, Coins, IndianRupee, Layers, FileText } from 'lucide-react';

interface CreateSessionFormProps {
  setTab: (tab: 'explore' | 'create' | 'profile' | 'hub') => void;
}

export const CreateSessionForm: React.FC<CreateSessionFormProps> = ({ setTab }) => {
  const { t, i18n } = useTranslation();
  const { createSession } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('cooking');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [mode, setMode] = useState<DeliveryMode>('online');
  const [costType, setCostType] = useState<CostType>('free');
  const [price, setPrice] = useState(0);

  // Form error states
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const tempErrors: Record<string, string> = {};
    let isValid = true;

    if (!title.trim()) {
      tempErrors.title = 'Title is required / शीर्षक आवश्यक है';
      isValid = false;
    }
    if (!description.trim()) {
      tempErrors.description = 'Description is required / विवरण आवश्यक है';
      isValid = false;
    }
    if (!date) {
      tempErrors.date = 'Date is required / तिथि आवश्यक है';
      isValid = false;
    }
    if (!time) {
      tempErrors.time = 'Time is required / समय आवश्यक है';
      isValid = false;
    }
    if (costType !== 'free' && (!price || price <= 0)) {
      tempErrors.price = 'Valid price is required / मान्य राशि आवश्यक है';
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleCostTypeChange = (type: CostType) => {
    setCostType(type);
    if (type === 'free') {
      setPrice(0);
    } else if (type === 'coins') {
      setPrice(5); // Default coin session cost is 5 coins
    } else {
      setPrice(100); // Default paid INR session cost
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createSession({
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      time,
      mode,
      costType,
      price: Number(price)
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('cooking');
    setDate('');
    setTime('');
    setMode('online');
    setCostType('free');
    setPrice(0);

    // Redirect to home/explore
    setTab('explore');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-in">
      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900 dark:shadow-none transition-colors duration-300">
        
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('session.create_title')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Host a class, share your experience, and earn credits or cash from your peers.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Class Title */}
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <BookOpen className="h-4.5 w-4.5 text-teal-500" />
              <span>{t('session.title')} *</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                errors.title ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
              }`}
              placeholder="e.g. Basic Sewing Techniques"
            />
            {errors.title && <p className="text-xs text-red-500 font-medium">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <FileText className="h-4.5 w-4.5 text-teal-500" />
              <span>{t('session.desc')} *</span>
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors resize-none ${
                errors.description ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
              }`}
              placeholder="Outline what students will learn, materials required, and basic session structure..."
            />
            {errors.description && <p className="text-xs text-red-500 font-medium">{errors.description}</p>}
          </div>

          {/* Skill Category Chips */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <Layers className="h-4.5 w-4.5 text-teal-500" />
              <span>{t('session.category')} *</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILL_CATEGORIES.map(cat => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-2xl px-4 py-2.5 text-sm font-semibold border transition-all ${
                      isSelected
                        ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                        : 'border-gray-200 bg-gray-50 text-gray-650 hover:bg-gray-100 dark:border-gray-750 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                    }`}
                  >
                    {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Calendar className="h-4.5 w-4.5 text-teal-500" />
                <span>{t('session.date')} *</span>
              </label>
              <input
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setDate(e.target.value)}
                className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                  errors.date ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
                }`}
              />
              {errors.date && <p className="text-xs text-red-500 font-medium">{errors.date}</p>}
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Clock className="h-4.5 w-4.5 text-teal-500" />
                <span>{t('session.time')} *</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                  errors.time ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
                }`}
              />
              {errors.time && <p className="text-xs text-red-500 font-medium">{errors.time}</p>}
            </div>
          </div>

          {/* Delivery Mode Chips */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <Map className="h-4.5 w-4.5 text-teal-500" />
              <span>{t('session.mode')} *</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('online')}
                className={`flex-1 rounded-2xl py-3 border font-semibold text-sm transition-all ${
                  mode === 'online'
                    ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                    : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-750 dark:bg-gray-800 dark:text-gray-400'
                }`}
              >
                {t('common.online')}
              </button>
              <button
                type="button"
                onClick={() => setMode('offline')}
                className={`flex-1 rounded-2xl py-3 border font-semibold text-sm transition-all ${
                  mode === 'offline'
                    ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                    : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-750 dark:bg-gray-800 dark:text-gray-400'
                }`}
              >
                {t('common.offline')}
              </button>
            </div>
          </div>

          {/* Cost Model Selection Chips */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <Coins className="h-4.5 w-4.5 text-teal-500" />
              <span>{t('session.cost_type')} *</span>
            </label>
            <div className="flex gap-2">
              {(['free', 'coins', 'paid'] as CostType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleCostTypeChange(type)}
                  className={`flex-1 rounded-2xl py-3 border font-semibold text-sm transition-all capitalize ${
                    costType === type
                      ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                      : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-750 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  {type === 'free' ? t('common.free') : type === 'coins' ? t('common.coins') : t('common.paid')}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Price Input */}
          {costType !== 'free' && (
            <div className="space-y-1 animate-fade-in">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
                {costType === 'coins' ? (
                  <Coins className="h-4.5 w-4.5 text-amber-500" />
                ) : (
                  <IndianRupee className="h-4.5 w-4.5 text-emerald-500" />
                )}
                <span>
                  {costType === 'coins' ? 'Required Coins' : 'Rupees Amount (INR)'} *
                </span>
              </label>
              
              {costType === 'coins' ? (
                // Lock coins cost to 5 as standard transaction fee defined in the system
                <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 px-4 py-3 text-gray-700 dark:text-gray-300 font-semibold">
                  <span>Standard Exchange Rate</span>
                  <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                    <Coins className="h-4 w-4" /> 5 coins
                  </span>
                </div>
              ) : (
                <input
                  type="number"
                  value={price || ''}
                  onChange={e => setPrice(Math.max(0, Number(e.target.value)))}
                  className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                    errors.price ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
                  }`}
                  placeholder="e.g. 150"
                  min="1"
                />
              )}
              {errors.price && <p className="text-xs text-red-500 font-medium">{errors.price}</p>}
            </div>
          )}

          {/* Fixed Confirms / Cancellations Screen Positions */}
          <div className="flex items-center gap-3 border-t border-gray-100 dark:border-gray-800 pt-6">
            <button
              type="submit"
              className="flex-1 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white py-3.5 font-bold shadow-md shadow-teal-500/20 active:scale-95 transition-all text-center"
            >
              {t('common.confirm')}
            </button>
            <button
              type="button"
              onClick={() => setTab('explore')}
              className="px-6 py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              {t('common.cancel')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
