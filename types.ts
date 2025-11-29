

export type UserRole = 'admin' | 'organizer' | 'guest';

export interface User {
  id: number;
  username: string;
  password: string; // In a real app, this would be a hash
  role: UserRole;
}

export interface EventDetailsType {
  name: string;
  date: string;
  startTime: string;
  endDate: string;
  endTime: string;
  description: string;
  organizer: string;
  contact: string;
  address: string;
  notes: string;
  guestCount: number;
  socialLinks: { [key: string]: string };
}

export interface Guest {
  id: number;
  name: string;
  phone: string;
  email: string;
  companions: { name: string }[];
  userId?: number; // Link to a user account
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  category: string;
  splitWith: number[]; // Array of guest IDs.
  paidById: number; // ID of the guest who paid.
  supplierPhone?: string;
  supplierEmail?: string;
}

export interface PollOption {
  id: number;
  text: string;
}

export interface Poll {
  id: number;
  question: string;
  options: PollOption[];
  votes: Map<number, number>; // guestId -> optionId
}

export interface Suggestion {
  id: number;
  guestId: number;
  text: string;
  isRead: boolean;
  reply: string;
}

export interface ChecklistItem {
  id: number;
  text: string;
  completed: boolean;
}

export interface Song {
  id: number;
  title: string;
  artist: string;
  addedByUserId: number;
  votes: number[]; // Array of userIds who voted
}

export interface TimelineItem {
  id: number;
  time: string;
  title: string;
  description: string;
}

export interface Event {
  id: number;
  organizerId: number; // Link to the user who is the organizer
  editorIds: number[]; // Array of user IDs with edit access
  details: EventDetailsType;
  guests: Guest[];
  expenses: Expense[];
  polls: Poll[];
  suggestions: Suggestion[];
  checklist: ChecklistItem[];
  playlist: Song[];
  timeline: TimelineItem[];
}

export type Tab = 'event' | 'guests' | 'expenses' | 'calculator' | 'invitation' | 'split' | 'social' | 'polls' | 'suggestions' | 'team' | 'profile' | 'checklist' | 'locations' | 'playlist' | 'timeline';