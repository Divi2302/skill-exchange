import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { UserProfile, Session, SyncItem, AppNotification, SkillCategory } from '../types';
import { LocalSyncQueue } from '../utils/syncQueue';

// Pre-defined categories
export const SKILL_CATEGORIES: { id: SkillCategory; labelEn: string; labelHi: string; color: string }[] = [
  { id: 'cooking',      labelEn: 'Cooking',       labelHi: 'खाना बनाना',    color: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200' },
  { id: 'stitching',    labelEn: 'Stitching',     labelHi: 'सिलाई-कढ़ाई',   color: 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200' },
  { id: 'coding',       labelEn: 'Coding',        labelHi: 'कोडिंग',         color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' },
  { id: 'farming',      labelEn: 'Farming',       labelHi: 'खेती-बाड़ी',     color: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' },
  { id: 'carpentry',    labelEn: 'Carpentry',     labelHi: 'बढ़ईगीरी',       color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' },
  { id: 'healthcare',   labelEn: 'Healthcare',    labelHi: 'स्वास्थ्य देखभाल', color: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' },
  { id: 'language',     labelEn: 'Languages',     labelHi: 'भाषा शिक्षा',    color: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200' },
  { id: 'mobile_repair',labelEn: 'Mobile Repair', labelHi: 'मोबाइल मरम्मत', color: 'bg-slate-100 text-slate-800 dark:bg-slate-950 dark:text-slate-200' },
  { id: 'music',        labelEn: 'Music',         labelHi: 'संगीत',          color: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200' },
  { id: 'art',          labelEn: 'Art & Craft',   labelHi: 'कला और शिल्प',  color: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200' },
];

// Verified regional districts for Bharat users
export const REGIONAL_DISTRICTS = [
  'Patna, Bihar',
  'Ranchi, Jharkhand',
  'Indore, Madhya Pradesh',
  'Jaipur, Rajasthan',
  'Lucknow, Uttar Pradesh',
  'Ahmedabad, Gujarat',
  'Pune, Maharashtra',
  'Bhopal, Madhya Pradesh',
  'Varanasi, Uttar Pradesh',
  'Nagpur, Maharashtra',
  'Jodhpur, Rajasthan',
  'Guwahati, Assam',
  'Bhubaneswar, Odisha',
  'Chandigarh, Punjab',
  'Dehradun, Uttarakhand'
];

interface AppContextType {
  currentUser: UserProfile;
  users: UserProfile[]; // Community hub users
  sessions: Session[];
  theme: 'light' | 'dark';
  language: 'en' | 'hi';
  isOnline: boolean;
  isSimulatedOffline: boolean;
  syncQueue: SyncItem[];
  isSyncing: boolean;
  notifications: AppNotification[];
  toggleTheme: () => void;
  toggleLanguage: () => void;
  toggleSimulatedOffline: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  createSession: (sessionData: Omit<Session, 'id' | 'hostId' | 'hostName' | 'hostVpa' | 'attendees'>) => void;
  bookSession: (sessionId: string) => boolean;
  followUser: (targetUserId: string) => void;
  unfollowUser: (targetUserId: string) => void;
  addNotification: (type: 'success' | 'alert', messageEn: string, messageHi: string) => void;
  removeNotification: (id: string) => void;
  triggerManualSync: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial state data
const DEFAULT_USER: UserProfile = {
  id: 'user_ramesh',
  displayName: 'Ramesh Kumar',
  bioText: 'Tailoring enthusiast and mobile photography hobbyist from Bihar.',
  location: 'Patna, Bihar',
  skillsToTeach: ['stitching'],
  skillsToLearn: ['coding', 'cooking', 'music', 'farming'],
  followingList: ['user_amit'],
  coins: 10,
  vpa: 'ramesh@upi'
};

const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user_sunita',
    displayName: 'Sunita Devi',
    bioText: 'Professional tailor with over 15 years of stitching and embroidery experience. I also teach basic hand-embroidery patterns.',
    location: 'Patna, Bihar',
    skillsToTeach: ['stitching', 'art'],
    skillsToLearn: ['cooking', 'language'],
    followingList: [],
    coins: 25,
    vpa: 'sunita@upi'
  },
  {
    id: 'user_amit',
    displayName: 'Amit Singh',
    bioText: 'Computer teacher helping rural youth learn coding and digital literacy. Python and Android beginner courses available.',
    location: 'Ranchi, Jharkhand',
    skillsToTeach: ['coding', 'mobile_repair'],
    skillsToLearn: ['stitching', 'music'],
    followingList: [],
    coins: 18,
    vpa: 'amit@upi'
  },
  {
    id: 'user_preeti',
    displayName: 'Preeti Sharma',
    bioText: 'Home chef specializing in traditional sweets and regional Madhya Pradesh cuisine. 500+ students taught.',
    location: 'Indore, Madhya Pradesh',
    skillsToTeach: ['cooking'],
    skillsToLearn: ['coding', 'art'],
    followingList: [],
    coins: 30,
    vpa: 'preeti@upi'
  },
  {
    id: 'user_mohan',
    displayName: 'Mohan Lal',
    bioText: 'Retired government health worker teaching basic first-aid and preventive healthcare to rural communities.',
    location: 'Jaipur, Rajasthan',
    skillsToTeach: ['healthcare'],
    skillsToLearn: ['farming', 'coding'],
    followingList: [],
    coins: 12,
    vpa: 'mohan@upi'
  },
  {
    id: 'user_kavita',
    displayName: 'Kavita Rao',
    bioText: 'Classical Carnatic vocalist and Harmonium teacher. Learn traditional Indian music theory online.',
    location: 'Pune, Maharashtra',
    skillsToTeach: ['music', 'language'],
    skillsToLearn: ['stitching', 'art'],
    followingList: [],
    coins: 22,
    vpa: 'kavita@upi'
  },
  {
    id: 'user_raju',
    displayName: 'Raju Verma',
    bioText: 'Organic farmer and soil science expert. Teaching natural farming techniques without chemical pesticides.',
    location: 'Varanasi, Uttar Pradesh',
    skillsToTeach: ['farming'],
    skillsToLearn: ['mobile_repair', 'coding'],
    followingList: [],
    coins: 8,
    vpa: 'raju@upi'
  }
];

const INITIAL_SESSIONS: Session[] = [
  {
    id: 'session_1',
    title: 'Basic Stitching & Hemming',
    description: 'Learn how to hem garments, sew simple buttons, and design basic neck patterns. Materials provided. Great for beginners.',
    category: 'stitching',
    date: '2026-06-20',
    time: '14:00',
    mode: 'offline',
    costType: 'coins',
    price: 5,
    hostId: 'user_sunita',
    hostName: 'Sunita Devi',
    hostVpa: 'sunita@upi',
    attendees: []
  },
  {
    id: 'session_2',
    title: 'Intro to Python Coding',
    description: 'Build your first software application using simple Python. No coding experience needed! Laptop or Android phone required.',
    category: 'coding',
    date: '2026-06-22',
    time: '11:00',
    mode: 'online',
    costType: 'free',
    price: 0,
    hostId: 'user_amit',
    hostName: 'Amit Singh',
    hostVpa: 'amit@upi',
    attendees: ['user_ramesh']
  },
  {
    id: 'session_3',
    title: 'Traditional Sweets & Gupchup Cooking',
    description: 'Learn to cook traditional Gulab Jamuns, Jalebi, and street-style Gupchup. Hands-on class with full recipe kit included.',
    category: 'cooking',
    date: '2026-06-25',
    time: '16:00',
    mode: 'offline',
    costType: 'paid',
    price: 150,
    hostId: 'user_preeti',
    hostName: 'Preeti Sharma',
    hostVpa: 'preeti@upi',
    attendees: []
  },
  {
    id: 'session_4',
    title: 'Android App Layout Design',
    description: 'Step-by-step layout design and state management for entry-level Android devices. Build a working chat UI.',
    category: 'coding',
    date: '2026-06-28',
    time: '10:00',
    mode: 'online',
    costType: 'coins',
    price: 5,
    hostId: 'user_amit',
    hostName: 'Amit Singh',
    hostVpa: 'amit@upi',
    attendees: []
  },
  {
    id: 'session_5',
    title: 'First Aid & Emergency Response',
    description: 'Basic first-aid techniques: CPR, wound care, snake bite response, and heat stroke management for rural households.',
    category: 'healthcare',
    date: '2026-06-30',
    time: '09:00',
    mode: 'offline',
    costType: 'free',
    price: 0,
    hostId: 'user_mohan',
    hostName: 'Mohan Lal',
    hostVpa: 'mohan@upi',
    attendees: []
  },
  {
    id: 'session_6',
    title: 'Harmonium for Beginners',
    description: 'Learn basic Harmonium scales, ragas, and bhajan accompaniment. Suitable for complete beginners, all ages welcome.',
    category: 'music',
    date: '2026-07-02',
    time: '18:00',
    mode: 'online',
    costType: 'coins',
    price: 5,
    hostId: 'user_kavita',
    hostName: 'Kavita Rao',
    hostVpa: 'kavita@upi',
    attendees: []
  },
  {
    id: 'session_7',
    title: 'Natural Farming Without Chemicals',
    description: 'Learn composting, vermicomposting, natural pest control, and crop rotation. Save money and improve your soil health.',
    category: 'farming',
    date: '2026-07-05',
    time: '07:00',
    mode: 'offline',
    costType: 'free',
    price: 0,
    hostId: 'user_raju',
    hostName: 'Raju Verma',
    hostVpa: 'raju@upi',
    attendees: []
  },
  {
    id: 'session_8',
    title: 'Smartphone Screen Replacement',
    description: 'Hands-on repair training: safely replace cracked screens on common Android models. Tools and replacement parts provided.',
    category: 'mobile_repair',
    date: '2026-07-08',
    time: '13:00',
    mode: 'offline',
    costType: 'paid',
    price: 200,
    hostId: 'user_amit',
    hostName: 'Amit Singh',
    hostVpa: 'amit@upi',
    attendees: []
  },
  {
    id: 'session_9',
    title: 'Madhubani Art for Beginners',
    description: 'Learn the ancient Bihari art form Madhubani painting — geometric patterns, folk motifs, and natural colours on paper.',
    category: 'art',
    date: '2026-07-10',
    time: '15:00',
    mode: 'online',
    costType: 'coins',
    price: 5,
    hostId: 'user_sunita',
    hostName: 'Sunita Devi',
    hostVpa: 'sunita@upi',
    attendees: []
  },
  {
    id: 'session_10',
    title: 'Spoken English for Daily Use',
    description: 'Build confidence in everyday English conversation. Practice greetings, shopping, banking, and phone calls.',
    category: 'language',
    date: '2026-07-12',
    time: '20:00',
    mode: 'online',
    costType: 'free',
    price: 0,
    hostId: 'user_kavita',
    hostName: 'Kavita Rao',
    hostVpa: 'kavita@upi',
    attendees: []
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();

  // Load initial states from localStorage if available
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const raw = localStorage.getItem('p2p_current_user');
    return raw ? JSON.parse(raw) : DEFAULT_USER;
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const raw = localStorage.getItem('p2p_users');
    return raw ? JSON.parse(raw) : INITIAL_USERS;
  });

  const [sessions, setSessions] = useState<Session[]>(() => {
    const raw = localStorage.getItem('p2p_sessions');
    return raw ? JSON.parse(raw) : INITIAL_SESSIONS;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const raw = localStorage.getItem('p2p_theme');
    return (raw as 'light' | 'dark') || 'light';
  });

  const [language, setLanguage] = useState<'en' | 'hi'>(() => {
    return (i18n.language && i18n.language.startsWith('hi')) ? 'hi' : 'en';
  });

  // Network offline state control
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [syncQueue, setSyncQueue] = useState<SyncItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Update browser online state
  useEffect(() => {
    const handleOnline = () => {
      if (!isSimulatedOffline) {
        setIsOnline(true);
        triggerSyncProcess();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isSimulatedOffline]);

  // Sync state to local storage when modified
  useEffect(() => {
    localStorage.setItem('p2p_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('p2p_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('p2p_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('p2p_theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Helper trigger for sync process
  const triggerSyncProcess = async () => {
    if (isSyncing || syncQueue.length === 0) return;
    setIsSyncing(true);
    await LocalSyncQueue.syncWithServer();
    setIsSyncing(false);
  };

  // Register the Offline Queue callback when component mounts
  useEffect(() => {
    LocalSyncQueue.registerSyncCallback(
      async (item: SyncItem) => {
        // Core handler executing actual mutations once "online"
        try {
          if (item.actionType === 'BOOK_SESSION') {
            const { sessionId, userId } = item.payload;
            
            setSessions(prev => prev.map(s => {
              if (s.id === sessionId) {
                // Prevent duplicate bookings
                if (s.attendees.includes(userId)) return s;

                // Credit calculations for Coin sessions
                if (s.costType === 'coins' && s.price > 0) {
                  // Charge attendee
                  setCurrentUser(current => ({
                    ...current,
                    coins: Math.max(0, current.coins - s.price)
                  }));
                  
                  // Credit host (minus 1 coin system tax)
                  const tax = 1;
                  const earned = Math.max(0, s.price - tax);
                  
                  setUsers(currUsers => currUsers.map(u => {
                    if (u.id === s.hostId) {
                      return { ...u, coins: u.coins + earned };
                    }
                    return u;
                  }));
                }

                return {
                  ...s,
                  attendees: [...s.attendees, userId]
                };
              }
              return s;
            }));
            
            const session = sessions.find(s => s.id === sessionId);
            if (session) {
              addNotification(
                'success',
                `Successfully booked "${session.title}"!`,
                `सत्र "${session.title}" सफलतापूर्वक बुक किया गया!`
              );
            }
          }
          
          else if (item.actionType === 'CREATE_SESSION') {
            const sessionData = item.payload;
            
            setSessions(prev => [sessionData, ...prev]);
            
            // Add coins to host for posting a session (incentive)
            setCurrentUser(current => ({
              ...current,
              coins: current.coins + 2 // Incentivize session creation with 2 coins
            }));

            addNotification(
              'success',
              `Session "${sessionData.title}" successfully created!`,
              `सत्र "${sessionData.title}" सफलतापूर्वक बनाया गया!`
            );
          }
          
          else if (item.actionType === 'UPDATE_PROFILE') {
            const updatedProfile = item.payload;
            setCurrentUser(current => ({
              ...current,
              ...updatedProfile
            }));
            addNotification(
              'success',
              'Profile updated successfully!',
              'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई!'
            );
          }
          
          return true; // Success
        } catch (err) {
          console.error("Failed executing sync item:", err);
          return false; // Fail
        }
      },
      (queue) => {
        setSyncQueue(queue);
      }
    );
    
    // Initial sync trigger if already online
    if (navigator.onLine && !isSimulatedOffline) {
      triggerSyncProcess();
    }
  }, [sessions]);

  // Theme Swapper
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Language Swapper
  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'hi' : 'en';
    setLanguage(nextLang);
    i18n.changeLanguage(nextLang);
  };

  // Simulated Offline Switch (extremely useful for local developer testing)
  const toggleSimulatedOffline = () => {
    setIsSimulatedOffline(prev => {
      const nextMode = !prev;
      if (nextMode) {
        setIsOnline(false);
      } else {
        setIsOnline(navigator.onLine);
        // If restoring online status, trigger sync
        if (navigator.onLine) {
          setTimeout(triggerSyncProcess, 100);
        }
      }
      return nextMode;
    });
  };

  // Update Profile Info
  const updateProfile = (profile: Partial<UserProfile>) => {
    const payload = { ...profile };
    
    // If online, apply immediately
    if (isOnline) {
      setCurrentUser(current => ({ ...current, ...payload }));
      addNotification(
        'success',
        'Profile updated successfully!',
        'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई!'
      );
    } else {
      // Offline, queue it
      LocalSyncQueue.add({
        actionType: 'UPDATE_PROFILE',
        payload
      });
      addNotification(
        'success',
        'Profile changes saved locally. Will sync when online.',
        'प्रोफ़ाइल के बदलाव ऑफलाइन सहेजे गए। ऑनलाइन होने पर सिंक होंगे।'
      );
    }
  };

  // Create Class Session
  const createSession = (sessionData: Omit<Session, 'id' | 'hostId' | 'hostName' | 'hostVpa' | 'attendees'>) => {
    const newSession: Session = {
      ...sessionData,
      id: `session_${Date.now()}`,
      hostId: currentUser.id,
      hostName: currentUser.displayName,
      hostVpa: currentUser.vpa || 'payee@upi',
      attendees: []
    };

    if (isOnline) {
      setSessions(prev => [newSession, ...prev]);
      
      // Incentivize session hosting by giving 2 coins
      setCurrentUser(current => ({
        ...current,
        coins: current.coins + 2
      }));

      addNotification(
        'success',
        `Session "${newSession.title}" successfully created!`,
        `सत्र "${newSession.title}" सफलतापूर्वक बनाया गया!`
      );
    } else {
      LocalSyncQueue.add({
        actionType: 'CREATE_SESSION',
        payload: newSession
      });
      addNotification(
        'success',
        'Class scheduled offline. Will post once connection returns.',
        'कक्षा ऑफलाइन शेड्यूल्ड की गई। इंटरनेट आने पर पोस्ट होगी।'
      );
    }
  };

  // Book Class Session
  const bookSession = (sessionId: string): boolean => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return false;

    // Credit validation check (checks Ca >= Cfee before booking)
    if (session.costType === 'coins' && currentUser.coins < session.price) {
      addNotification(
        'alert',
        'Insufficient Coins! Teach a session to earn more.',
        'सिक्के कम हैं! सिखाने के लिए कक्षा बनाएं और सिक्के कमाएं।'
      );
      return false;
    }

    if (isOnline) {
      // Apply immediately
      setSessions(prev => prev.map(s => {
        if (s.id === sessionId) {
          if (s.attendees.includes(currentUser.id)) return s;

          // Process Credit engine
          if (s.costType === 'coins' && s.price > 0) {
            // Deduct attendee coins
            setCurrentUser(current => ({
              ...current,
              coins: Math.max(0, current.coins - s.price)
            }));

            // Credit host (minus 1 system tax)
            const tax = 1;
            const earned = Math.max(0, s.price - tax);
            setUsers(currUsers => currUsers.map(u => {
              if (u.id === s.hostId) {
                return { ...u, coins: u.coins + earned };
              }
              return u;
            }));
          }

          return {
            ...s,
            attendees: [...s.attendees, currentUser.id]
          };
        }
        return s;
      }));

      addNotification(
        'success',
        `Successfully booked "${session.title}"!`,
        `सत्र "${session.title}" सफलतापूर्वक बुक किया गया!`
      );
      return true;
    } else {
      // Offline booking
      // Deduct client-side coins locally immediately for responsive feedback (optimistic update)
      if (session.costType === 'coins') {
        setCurrentUser(current => ({
          ...current,
          coins: Math.max(0, current.coins - session.price)
        }));
      }

      LocalSyncQueue.add({
        actionType: 'BOOK_SESSION',
        payload: { sessionId, userId: currentUser.id }
      });

      addNotification(
        'success',
        'Booking requested offline. Will confirm once connection returns.',
        'बुकिंग ऑफलाइन दर्ज हुई। इंटरनेट वापस आने पर पुष्टि होगी।'
      );
      return true;
    }
  };

  // Follow/Unfollow Users
  const followUser = (targetUserId: string) => {
    setCurrentUser(current => {
      if (current.followingList.includes(targetUserId)) return current;
      return {
        ...current,
        followingList: [...current.followingList, targetUserId]
      };
    });
    
    const targetUser = users.find(u => u.id === targetUserId);
    if (targetUser) {
      addNotification(
        'success',
        `Following ${targetUser.displayName}`,
        `अब आप ${targetUser.displayName} को फॉलो कर रहे हैं`
      );
    }
  };

  const unfollowUser = (targetUserId: string) => {
    setCurrentUser(current => ({
      ...current,
      followingList: current.followingList.filter(id => id !== targetUserId)
    }));
  };

  // Notification Engine Helper Actions
  const addNotification = (type: 'success' | 'alert', messageEn: string, messageHi: string) => {
    const id = `notif_${Date.now()}_${Math.random()}`;
    const newNotif: AppNotification = { id, type, messageEn, messageHi };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Force trigger sync queue
  const triggerManualSync = () => {
    triggerSyncProcess();
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      sessions,
      theme,
      language,
      isOnline,
      isSimulatedOffline,
      syncQueue,
      isSyncing,
      notifications,
      toggleTheme,
      toggleLanguage,
      toggleSimulatedOffline,
      updateProfile,
      createSession,
      bookSession,
      followUser,
      unfollowUser,
      addNotification,
      removeNotification,
      triggerManualSync
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
