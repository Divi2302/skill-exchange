import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, SKILL_CATEGORIES } from '../context/AppContext';
import type { UserProfile, Session } from '../types';
import { MapPin, Coins, Award, BookOpen, UserCheck, UserPlus, ArrowLeft, Calendar } from 'lucide-react';

export const CommunityHub: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { users, sessions, currentUser, followUser, unfollowUser } = useApp();

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const isFollowing = (userId: string) => currentUser.followingList.includes(userId);

  const handleFollowToggle = (e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    if (isFollowing(userId)) {
      unfollowUser(userId);
    } else {
      followUser(userId);
    }
  };

  // Filter sessions hosted by this user
  const getUserSessions = (userId: string): Session[] => {
    return sessions.filter(s => s.hostId === userId);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      {!selectedUser ? (
        /* ================= DIRECTORY VIEW ================= */
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('common.hub')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Browse profiles, follow local teachers, and discover skill opportunities.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {users.map(user => {
              const userSkillsTeach = user.skillsToTeach;
              const hostedCount = getUserSessions(user.id).length;

              return (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-md hover:shadow-lg transition-all dark:border-gray-800 dark:bg-gray-900 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* User Info */}
                    <div className="space-y-1">
                      <h3 className="font-bold text-gray-900 group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-400 transition-colors">
                        {user.displayName}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <MapPin className="h-3 w-3" />
                        <span>{user.location}</span>
                      </div>
                    </div>

                    {/* Follow Action */}
                    <button
                      onClick={(e) => handleFollowToggle(e, user.id)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
                        isFollowing(user.id)
                          ? 'border-teal-200 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-950/20 dark:text-teal-400'
                          : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 dark:border-gray-750 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                      title={isFollowing(user.id) ? t('common.following') : t('common.follow')}
                    >
                      {isFollowing(user.id) ? <UserCheck className="h-4.5 w-4.5" /> : <UserPlus className="h-4.5 w-4.5" />}
                    </button>
                  </div>

                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                    {user.bioText}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1">
                    {userSkillsTeach.map(skillId => {
                      const cat = SKILL_CATEGORIES.find(c => c.id === skillId);
                      return cat ? (
                        <span key={skillId} className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${cat.color}`}>
                          {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                        </span>
                      ) : null;
                    })}
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-3 flex items-center justify-between text-xs text-gray-400 dark:border-gray-800">
                    <span className="font-semibold text-teal-600 dark:text-teal-400">
                      {hostedCount} {hostedCount === 1 ? 'class' : 'classes'} listed
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Coins className="h-3.5 w-3.5 text-amber-500" />
                      {user.coins} coins
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================= PROFILE RESUME DETAIL VIEW ================= */
        <div className="space-y-6">
          <button
            onClick={() => setSelectedUser(null)}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('common.back')}</span>
          </button>

          <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedUser.displayName}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-teal-500" />
                    {selectedUser.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-0.5">
                    <Coins className="h-4 w-4 text-amber-500" />
                    {selectedUser.coins} coins
                  </span>
                </div>
              </div>

              <button
                onClick={(e) => handleFollowToggle(e, selectedUser.id)}
                className={`flex items-center justify-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-bold border transition-all ${
                  isFollowing(selectedUser.id)
                    ? 'border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900/40 dark:bg-teal-950/20 dark:text-teal-400'
                    : 'border-teal-500 bg-teal-500 text-white hover:bg-teal-600 shadow-md shadow-teal-500/10'
                }`}
              >
                {isFollowing(selectedUser.id) ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    <span>{t('common.following')}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>{t('common.follow')}</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 text-gray-600 dark:text-gray-300 italic border-l-4 border-teal-500 pl-3">
              "{selectedUser.bioText}"
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 border-t border-gray-100 pt-6 dark:border-gray-800">
              {/* Teaching skills */}
              <div className="rounded-2xl bg-teal-50/20 p-4 dark:bg-teal-950/10 border border-teal-100/10">
                <div className="flex items-center gap-1.5 text-teal-800 dark:text-teal-400 font-bold text-sm mb-2">
                  <Award className="h-4.5 w-4.5" />
                  <span>{t('profile.skills_teach')}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.skillsToTeach.map(skillId => {
                    const cat = SKILL_CATEGORIES.find(c => c.id === skillId);
                    return cat ? (
                      <span key={skillId} className={`px-2.5 py-1 rounded-xl text-xs font-semibold ${cat.color}`}>
                        {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>

              {/* Learning skills */}
              <div className="rounded-2xl bg-indigo-50/20 p-4 dark:bg-indigo-950/10 border border-indigo-100/10">
                <div className="flex items-center gap-1.5 text-indigo-800 dark:text-indigo-400 font-bold text-sm mb-2">
                  <BookOpen className="h-4.5 w-4.5" />
                  <span>{t('profile.skills_learn')}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.skillsToLearn.map(skillId => {
                    const cat = SKILL_CATEGORIES.find(c => c.id === skillId);
                    return cat ? (
                      <span key={skillId} className={`px-2.5 py-1 rounded-xl text-xs font-semibold ${cat.color}`}>
                        {i18n.language === 'hi' ? cat.labelHi : cat.labelEn}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            </div>

            {/* Hosted sessions sub-section */}
            <div className="mt-8 border-t border-gray-100 pt-6 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Calendar className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                <span>Classes Scheduled by {selectedUser.displayName}</span>
              </h2>

              {getUserSessions(selectedUser.id).length === 0 ? (
                <p className="text-sm text-gray-400 italic">No classes scheduled yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {getUserSessions(selectedUser.id).map(session => (
                    <div
                      key={session.id}
                      className="rounded-xl border border-gray-150 bg-gray-50/40 p-4 dark:border-gray-800 dark:bg-gray-900/60"
                    >
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">
                        {session.title}
                      </h4>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                        {session.description}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                        <span>{session.date} • {session.time}</span>
                        <span className="font-semibold text-teal-600 dark:text-teal-400">
                          {session.costType === 'free' ? t('common.free') : session.costType === 'paid' ? `₹${session.price}` : `${session.price} coins`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
