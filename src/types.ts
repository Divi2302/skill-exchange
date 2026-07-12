export interface UserProfile {
  id: string;
  displayName: string;
  bioText: string;
  location: string;
  skillsToTeach: string[];
  skillsToLearn: string[];
  followingList: string[]; // List of user IDs that this user follows
  coins: number;           // User's virtual credit balance
  vpa: string;             // Payee Address for UPI (e.g. host@upi)
}

export type DeliveryMode = 'online' | 'offline';
export type CostType = 'free' | 'paid' | 'coins';
export type SkillCategory =
  | 'cooking'
  | 'stitching'
  | 'coding'
  | 'farming'
  | 'carpentry'
  | 'healthcare'
  | 'language'
  | 'mobile_repair'
  | 'music'
  | 'art';

export interface Session {
  id: string;
  title: string;
  description: string;
  category: SkillCategory;
  date: string;
  time: string;
  mode: DeliveryMode;
  costType: CostType;
  price: number; // Coins (e.g., 5) or Rupees (INR, e.g., 200) depending on costType
  hostId: string;
  hostName: string;
  hostVpa: string;
  attendees: string[]; // List of user IDs who booked this session
}

export interface SyncItem {
  id: string;
  actionType: 'BOOK_SESSION' | 'CREATE_SESSION' | 'UPDATE_PROFILE';
  payload: any;
  timestamp: number;
}

export interface AppNotification {
  id: string;
  type: 'success' | 'alert';
  messageEn: string;
  messageHi: string;
}
