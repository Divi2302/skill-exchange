import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, SKILL_CATEGORIES, REGIONAL_DISTRICTS } from '../context/AppContext';
import { User, MapPin, Award, BookOpen, CreditCard, Coins, Check, Edit2 } from 'lucide-react';

export const UserProfileForm: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { currentUser, updateProfile } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [bioText, setBioText] = useState(currentUser.bioText);
  const [location, setLocation] = useState(currentUser.location);
  const [skillsToTeach, setSkillsToTeach] = useState<string[]>(currentUser.skillsToTeach);
  const [skillsToLearn, setSkillsToLearn] = useState<string[]>(currentUser.skillsToLearn);
  const [vpa, setVpa] = useState(currentUser.vpa || '');
  
  // Validation states
  const [nameError, setNameError] = useState('');
  const [vpaError, setVpaError] = useState('');
  const [skillsTeachError, setSkillsTeachError] = useState('');
  const [skillsLearnError, setSkillsLearnError] = useState('');

  const handleToggleTeachSkill = (skillId: string) => {
    setSkillsToTeach(prev =>
      prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
    );
    setSkillsTeachError('');
  };

  const handleToggleLearnSkill = (skillId: string) => {
    setSkillsToLearn(prev =>
      prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
    );
    setSkillsLearnError('');
  };

  const validate = (): boolean => {
    let isValid = true;
    
    // Name validation: Letters and spaces only, min 3 chars
    const nameRegex = /^[a-zA-Z\s]{3,}$/;
    if (!displayName.trim()) {
      setNameError('Name is required / नाम आवश्यक है');
      isValid = false;
    } else if (!nameRegex.test(displayName)) {
      setNameError('Must be at least 3 letters and contain no symbols / नाम कम से कम 3 अक्षरों का होना चाहिए');
      isValid = false;
    } else {
      setNameError('');
    }

    // VPA validation: standard UPI address structure
    const vpaRegex = /^[\w.\-_]+@[\w.\-_]+$/;
    if (vpa.trim() && !vpaRegex.test(vpa)) {
      setVpaError('Invalid UPI address (e.g. name@upi) / गलत UPI पता');
      isValid = false;
    } else {
      setVpaError('');
    }

    // Skills validation: at least 1 skill in teach and 1 skill in learn
    if (skillsToTeach.length === 0) {
      setSkillsTeachError('Select at least 1 skill to teach / कम से कम 1 हुनर चुनें जिसे आप सिखा सकें');
      isValid = false;
    } else {
      setSkillsTeachError('');
    }

    if (skillsToLearn.length === 0) {
      setSkillsLearnError('Select at least 1 skill to learn / कम से कम 1 हुनर चुनें जिसे आप सीखना चाहते हैं');
      isValid = false;
    } else {
      setSkillsLearnError('');
    }

    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    updateProfile({
      displayName: displayName.trim(),
      bioText: bioText.trim(),
      location,
      skillsToTeach,
      skillsToLearn,
      vpa: vpa.trim()
    });

    setIsEditing(false);
  };

  const handleCancel = () => {
    setDisplayName(currentUser.displayName);
    setBioText(currentUser.bioText);
    setLocation(currentUser.location);
    setSkillsToTeach(currentUser.skillsToTeach);
    setSkillsToLearn(currentUser.skillsToLearn);
    setVpa(currentUser.vpa || '');
    setNameError('');
    setVpaError('');
    setSkillsTeachError('');
    setSkillsLearnError('');
    setIsEditing(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-in">
      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-gray-100/50 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none transition-colors duration-300">
        
        {/* Profile Card Header Banner */}
        <div className="h-32 bg-gradient-to-r from-teal-400 to-emerald-400 dark:from-teal-800 dark:to-emerald-800 opacity-80" />

        <div className="relative px-6 pb-8">
          {/* Avatar Icon */}
          <div className="absolute -top-12 left-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-teal-100 text-teal-600 border-4 border-white dark:bg-teal-950 dark:text-teal-400 dark:border-gray-900 shadow-md">
            <User className="h-12 w-12" />
          </div>

          <div className="flex justify-end pt-4">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 border border-gray-200/60 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:border-gray-700"
              >
                <Edit2 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {!isEditing ? (
            /* ================= VIEW MODE ================= */
            <div className="mt-6 space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{currentUser.displayName}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-teal-500" />
                    <span>{currentUser.location}</span>
                  </div>
                  <span className="hidden sm:inline">•</span>
                  <div className="flex items-center gap-1">
                    <Coins className="h-4 w-4 text-amber-500" />
                    <span>{currentUser.coins} coins</span>
                  </div>
                  {currentUser.vpa && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <div className="flex items-center gap-1 font-mono text-xs bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded border dark:border-gray-700">
                        <CreditCard className="h-3.5 w-3.5 text-gray-400" />
                        <span>UPI: {currentUser.vpa}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {currentUser.bioText && (
                <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                  <p className="text-gray-600 dark:text-gray-300 italic">"{currentUser.bioText}"</p>
                </div>
              )}

              {/* Skills Grid */}
              <div className="grid gap-6 border-t border-gray-100 dark:border-gray-800 pt-6 sm:grid-cols-2">
                
                {/* Skills Can Teach */}
                <div className="rounded-2xl bg-teal-50/30 border border-teal-100/30 p-5 dark:bg-teal-950/10 dark:border-teal-900/10">
                  <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 font-bold mb-3">
                    <Award className="h-5 w-5" />
                    <h2>{t('profile.skills_teach')}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.skillsToTeach.map(skillId => {
                      const cat = SKILL_CATEGORIES.find(c => c.id === skillId);
                      return cat ? (
                        <span key={skillId} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${cat.color}`}>
                          {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>

                {/* Skills Want to Learn */}
                <div className="rounded-2xl bg-indigo-50/30 border border-indigo-100/30 p-5 dark:bg-indigo-950/10 dark:border-indigo-900/10">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold mb-3">
                    <BookOpen className="h-5 w-5" />
                    <h2>{t('profile.skills_learn')}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.skillsToLearn.map(skillId => {
                      const cat = SKILL_CATEGORIES.find(c => c.id === skillId);
                      return cat ? (
                        <span key={skillId} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${cat.color}`}>
                          {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            /* ================= EDIT MODE ================= */
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              
              {/* Display Name Input */}
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('profile.name')} *
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => {
                    setDisplayName(e.target.value);
                    setNameError('');
                  }}
                  className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                    nameError 
                      ? 'border-red-400 focus:border-red-500' 
                      : displayName.trim().length >= 3 
                        ? 'border-green-300 focus:border-green-400 dark:border-green-800' 
                        : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
                  }`}
                  placeholder="e.g. Ramesh Kumar"
                />
                {nameError && <p className="text-xs text-red-500 font-medium">{nameError}</p>}
              </div>

              {/* Bio Area */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {t('profile.bio')}
                  </label>
                  <span className={`${bioText.length > 160 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                    {bioText.length}/160
                  </span>
                </div>
                <textarea
                  value={bioText}
                  onChange={e => setBioText(e.target.value.substring(0, 160))}
                  rows={3}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 dark:border-gray-700 focus:border-teal-500 transition-colors resize-none"
                  placeholder="Tell us a little about your background..."
                />
              </div>

              {/* Geographic Location Dropdown */}
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('profile.location')} *
                </label>
                <select
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 dark:border-gray-700 focus:border-teal-500 transition-colors"
                >
                  {REGIONAL_DISTRICTS.map(dist => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>

              {/* VPA UPI Input */}
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('profile.vpa')}
                </label>
                <input
                  type="text"
                  value={vpa}
                  onChange={e => {
                    setVpa(e.target.value);
                    setVpaError('');
                  }}
                  className={`w-full rounded-2xl border px-4 py-3 outline-none text-gray-900 dark:text-white dark:bg-gray-800 transition-colors ${
                    vpaError 
                      ? 'border-red-400 focus:border-red-500' 
                      : vpa.trim().length > 0 && !vpaError
                        ? 'border-green-300 focus:border-green-400 dark:border-green-800'
                        : 'border-gray-200 focus:border-teal-500 dark:border-gray-700'
                  }`}
                  placeholder="e.g. name@upi"
                />
                {vpaError && <p className="text-xs text-red-500 font-medium">{vpaError}</p>}
              </div>

              {/* Skills I Can Teach - Touch-friendly chips */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('profile.skills_teach')} *
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_CATEGORIES.map(cat => {
                    const isSelected = skillsToTeach.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleTeachSkill(cat.id)}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                          isSelected
                            ? 'bg-teal-500 text-white shadow-md shadow-teal-500/10'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-750'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4" />}
                        <span>{i18n.language === 'hi' ? cat.labelHi : cat.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
                {skillsTeachError && <p className="text-xs text-red-500 font-medium">{skillsTeachError}</p>}
              </div>

              {/* Skills I Want to Learn - Touch-friendly chips */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t('profile.skills_learn')} *
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_CATEGORIES.map(cat => {
                    const isSelected = skillsToLearn.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleLearnSkill(cat.id)}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                          isSelected
                            ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/10'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-750'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4" />}
                        <span>{i18n.language === 'hi' ? cat.labelHi : cat.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
                {skillsLearnError && <p className="text-xs text-red-500 font-medium">{skillsLearnError}</p>}
              </div>

              {/* Action Buttons with Fixed Screen Positioning */}
              <div className="flex items-center gap-3 border-t border-gray-100 dark:border-gray-800 pt-6">
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white py-3.5 font-bold shadow-md shadow-teal-500/20 active:scale-95 transition-all text-center"
                >
                  {t('common.save')}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                >
                  {t('common.cancel')}
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};
