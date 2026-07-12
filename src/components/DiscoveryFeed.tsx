import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, SKILL_CATEGORIES } from '../context/AppContext';
import type { Session, SkillCategory, DeliveryMode, CostType } from '../types';
import { SessionCard } from './SessionCard';
import { SessionDetails } from './SessionDetails';
import { Search, Filter, Sparkles, BookOpen, Layers, CheckSquare, Square } from 'lucide-react';

export const DiscoveryFeed: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { sessions, currentUser } = useApp();

  const [activeSession, setActiveSession] = useState<Session | null>(null);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'all'>('all');
  
  // Filter checkboxes
  const [filterModes, setFilterModes] = useState<DeliveryMode[]>(['online', 'offline']);
  const [filterCosts, setFilterCosts] = useState<CostType[]>(['free', 'coins', 'paid']);
  
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);

  // Toggle delivery mode checkbox filter
  const handleToggleMode = (mode: DeliveryMode) => {
    setFilterModes(prev =>
      prev.includes(mode) ? prev.filter(m => m !== mode) : [...prev, mode]
    );
  };

  // Toggle cost model checkbox filter
  const handleToggleCost = (cost: CostType) => {
    setFilterCosts(prev =>
      prev.includes(cost) ? prev.filter(c => c !== cost) : [...prev, cost]
    );
  };

  // Filter sessions dynamically based on criteria (runs instantly on client)
  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      // 1. Search Query text match (title, host, category)
      const matchesSearch = 
        session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.hostName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      // 2. Category selection
      const matchesCategory = selectedCategory === 'all' || session.category === selectedCategory;

      // 3. Delivery Mode filter check
      const matchesMode = filterModes.includes(session.mode);

      // 4. Cost Model filter check
      const matchesCost = filterCosts.includes(session.costType);

      return matchesSearch && matchesCategory && matchesMode && matchesCost;
    });
  }, [sessions, searchQuery, selectedCategory, filterModes, filterCosts]);

  // Recommended Sessions based on currentUser interest categories
  const recommendedSessions = useMemo(() => {
    return sessions.filter(session => {
      // Must not be hosted by user and must match learning interests
      return session.hostId !== currentUser.id && 
             currentUser.skillsToLearn.includes(session.category) &&
             !session.attendees.includes(currentUser.id);
    });
  }, [sessions, currentUser]);

  if (activeSession) {
    return (
      <SessionDetails 
        session={activeSession} 
        onBack={() => setActiveSession(null)} 
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-fade-in">
      
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-12 text-white shadow-md sm:px-12 sm:py-16 md:px-16 md:py-20 mb-8">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-emerald-500/20 blur-2xl" />
        
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
            <span>Peer-to-Peer Skill Exchange</span>
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl leading-tight">
            {t('hero.title')}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-emerald-50/90 leading-relaxed font-medium">
            {t('hero.subtitle')}
          </p>
        </div>
      </div>

      {/* About Us & Founder Spotlight Section */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        
        {/* Mission Card */}
        <div className="md:col-span-2 rounded-2xl border border-gray-150 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <span>{t('about.title')}</span>
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-350 leading-relaxed">
              {t('about.description')}
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-4 text-xs font-bold text-teal-600 dark:text-teal-400">
            <span>✓ 100% Peer-to-Peer</span>
            <span>✓ Secure Coin System</span>
            <span>✓ Offline-First Syncing</span>
          </div>
        </div>

        {/* Founder Spotlight Card */}
        <div className="rounded-2xl border border-gray-150 bg-gradient-to-br from-teal-50/50 to-emerald-50/30 p-6 dark:border-gray-850 dark:bg-gray-900 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-teal-500/20 transition-all">
          <div className="absolute right-0 top-0 h-16 w-16 bg-teal-500/10 rounded-bl-full pointer-events-none" />
          <div className="space-y-3 z-10">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              {t('about.founder_title')}
            </span>
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
              {t('about.founder_name')}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-350 leading-relaxed">
              {t('about.founder_bio')}
            </p>
          </div>
          <div className="mt-4 pt-3 flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
            <span>Hunar Exchange Vision 2026</span>
          </div>
        </div>

      </div>

      {/* 1. SEARCH BAR & FILTERS HEADER */}
      <div className="space-y-3">
        <div className="flex gap-2">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="absolute top-3.5 left-4 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('common.search')}
              className="w-full rounded-2xl border border-gray-200 pl-12 pr-4 py-3.5 outline-none text-sm text-gray-900 dark:text-white dark:bg-gray-900 dark:border-gray-800 focus:border-teal-500 transition-colors shadow-sm"
            />
          </div>

          {/* Filter Collapse Trigger */}
          <button
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className={`flex items-center gap-1.5 rounded-2xl border px-4 py-3.5 text-sm font-semibold transition-all ${
              isFilterExpanded
                ? 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-teal-950/20 dark:border-teal-900'
                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-750 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800'
            }`}
          >
            <Filter className="h-4.5 w-4.5" />
            <span>{t('common.filter')}</span>
          </button>
        </div>

        {/* Expandable Filter Box using Big Large Checkbox Toggles */}
        {isFilterExpanded && (
          <div className="rounded-2xl border border-gray-150 bg-gray-50/50 p-4 dark:border-gray-800 dark:bg-gray-900/40 space-y-4 animate-scale-up">
            
            {/* Delivery mode toggles */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('session.mode')}
              </span>
              <div className="flex flex-wrap gap-3">
                {(['online', 'offline'] as DeliveryMode[]).map(mode => {
                  const isChecked = filterModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleToggleMode(mode)}
                      className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold border border-gray-200 hover:bg-gray-50 dark:bg-gray-900 dark:border-gray-800 transition-all shadow-sm"
                    >
                      {isChecked ? (
                        <CheckSquare className="h-4.5 w-4.5 text-teal-500 fill-teal-50 dark:fill-teal-950" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-gray-300" />
                      )}
                      <span>{mode === 'online' ? t('common.online') : t('common.offline')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price model toggles */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('session.cost_type')}
              </span>
              <div className="flex flex-wrap gap-3">
                {(['free', 'coins', 'paid'] as CostType[]).map(cost => {
                  const isChecked = filterCosts.includes(cost);
                  return (
                    <button
                      key={cost}
                      type="button"
                      onClick={() => handleToggleCost(cost)}
                      className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold border border-gray-200 hover:bg-gray-50 dark:bg-gray-900 dark:border-gray-800 transition-all shadow-sm"
                    >
                      {isChecked ? (
                        <CheckSquare className="h-4.5 w-4.5 text-teal-500 fill-teal-50 dark:fill-teal-950" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-gray-300" />
                      )}
                      <span>{cost === 'free' ? t('common.free') : cost === 'coins' ? t('common.coins') : t('common.paid')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* 2. TRENDING SKILLS CATEGORIES (TOP FILTER CHIPS) */}
      <div className="mt-6 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
          <Layers className="h-4 w-4" />
          <span>{t('feed.trending')}</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-all ${
              selectedCategory === 'all'
                ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-650 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-855'
            }`}
          >
            {t('common.all')}
          </button>
          {SKILL_CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                  isSelected
                    ? 'bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-500/10'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-650 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-855'
                }`}
              >
                {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. RECOMMENDED CLASSES SECTION (Interests Matched) */}
      {recommendedSessions.length > 0 && searchQuery === '' && selectedCategory === 'all' && (
        <div className="mt-8 space-y-3">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="h-4.5 w-4.5 text-amber-500 fill-amber-400" />
            <span>{t('feed.recommended')}</span>
          </h2>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedSessions.slice(0, 3).map(session => (
              <SessionCard
                key={session.id}
                session={session}
                onOpenDetails={setActiveSession}
              />
            ))}
          </div>
        </div>
      )}

      {/* 4. DISCOVERY CLASSES GRID */}
      <div className="mt-8 space-y-4">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
          <BookOpen className="h-4.5 w-4.5 text-teal-600 dark:text-teal-400" />
          <span>{t('common.explore')}</span>
        </h2>

        {filteredSessions.length === 0 ? (
          <div className="text-center py-12 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-900/20">
            <p className="text-gray-500 dark:text-gray-400">{t('feed.no_results')}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSessions.map(session => (
              <SessionCard
                key={session.id}
                session={session}
                onOpenDetails={setActiveSession}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
