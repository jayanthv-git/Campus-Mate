export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  department: string;
  year: number;
  semester: number;
  avatarInitials: string;
  avatarHue: string;
  bio: string;
  skills: string[];
  interests: string[];
  mentorId?: string;
  sustainabilityPoints: number;
  notificationsEnabled: boolean;
  emailDigest: boolean;
  isDemoSession: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  category: 'Academic' | 'Campus' | 'Placement' | 'Club' | 'Facility';
  publishedAt: string;
  author: string;
  pinned?: boolean;
}

export interface TimetableEntry {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  location: string;
  instructor: string;
  type: 'Lecture' | 'Lab' | 'Tutorial' | 'Workshop';
}

export interface Reminder {
  id: string;
  title: string;
  dueLabel: string;
  moduleSlug?: string;
  priority: 'normal' | 'high';
  completed: boolean;
}

export type LocationCategory =
  | 'Academic'
  | 'Laboratory'
  | 'Library'
  | 'Canteen'
  | 'Hostel'
  | 'Sports'
  | 'Admin';

export interface CampusLocation {
  id: string;
  name: string;
  code: string;
  category: LocationCategory;
  floorInfo: string;
  description: string;
  coordinates: { x: number; y: number }; // SVG 0..1000 x 0..640 space
  facilities: string[];
  openHours: string;
  accessible: boolean;
}

export interface CampusPath {
  id: string;
  fromId: string;
  toId: string;
  distanceMeters: number;
  walkingMinutes: number;
  accessible: boolean;
  waypoints: Array<{ x: number; y: number }>;
}

export type EventCategory =
  | 'Technical'
  | 'Cultural'
  | 'Sports'
  | 'Workshops'
  | 'Hackathons'
  | 'Club activities';

export interface Event {
  id: string;
  title: string;
  category: EventCategory;
  dateISO: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  organizer: string;
  capacity: number;
  registeredCount: number;
  featured?: boolean;
  summary: string;
  highlights: string[];
  coverGradient: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  studentId: string;
  registeredAt: string;
  status: 'Confirmed (Demo)' | 'Waitlisted (Demo)';
}

export interface Mentor {
  id: string;
  name: string;
  department: string;
  year: number;
  roleTitle: string;
  avatarInitials: string;
  avatarColor: string;
  skills: string[];
  focusAreas: string[];
  availability: 'Available' | 'Limited' | 'Busy';
  matchScore: number;
  bio: string;
  sessionsHosted: number;
  officeHours: string;
  featured?: boolean;
}

export interface MentorshipRequest {
  id: string;
  mentorId: string;
  studentName: string;
  studentDept: string;
  direction: 'outgoing' | 'incoming';
  topic: string;
  message: string;
  preferredSlot: string;
  status: 'Pending' | 'Accepted' | 'Scheduled' | 'Declined';
  createdAt: string;
}

export interface SkillOffering {
  id: string;
  studentName: string;
  department: string;
  year: number;
  avatarInitials: string;
  offerSkill: string;
  wantSkill: string;
  level: 'Beginner-friendly' | 'Intermediate' | 'Advanced';
  format: 'In-person' | 'Hybrid' | 'Online';
  availability: string;
  description: string;
  matchScore: number;
}

export interface SkillExchange {
  id: string;
  partnerName: string;
  partnerDept: string;
  youOffer: string;
  youLearn: string;
  status: 'Pending' | 'Active' | 'Completed';
  nextSession?: string;
  sessionsDone: number;
  totalSessions: number;
}

export type LostFoundCategory =
  | 'ID Cards'
  | 'Electronics'
  | 'Stationery'
  | 'Accessories'
  | 'Books'
  | 'Other';

export interface LostFoundItem {
  id: string;
  title: string;
  kind: 'lost' | 'found';
  status: 'Lost' | 'Found' | 'Claimed' | 'Returned';
  category: LostFoundCategory;
  location: string;
  dateLabel: string;
  description: string;
  reporterName: string;
  pickupDesk?: string;
  imagePreview?: string;
}

export interface ItemClaim {
  id: string;
  itemId: string;
  claimantName: string;
  verificationNote: string;
  submittedAt: string;
  status: 'Pending Review (Demo)' | 'Approved (Demo)';
}

export type SuggestionCategory =
  | 'Academics'
  | 'Campus facilities'
  | 'Canteen'
  | 'Transportation'
  | 'Student welfare'
  | 'Events'
  | 'General suggestions';

export interface StudentSuggestion {
  id: string;
  title: string;
  body: string;
  category: SuggestionCategory;
  anonymous: boolean;
  authorLabel: string;
  createdAt: string;
  votes: number;
  hasVoted?: boolean;
  status: 'Under Review' | 'Planned' | 'In Progress' | 'Implemented';
  adminResponse?: {
    responder: string;
    message: string;
    respondedAt: string;
  };
  isMine?: boolean;
}

export type MarketplaceCategory =
  | 'Textbooks'
  | 'Electronics'
  | 'Calculators'
  | 'Stationery'
  | 'College essentials'
  | 'Other items';

export interface MarketplaceListing {
  id: string;
  title: string;
  category: MarketplaceCategory;
  priceInr: number;
  originalPriceInr?: number;
  condition: 'Like New' | 'Good' | 'Fair';
  sellerName: string;
  sellerDept: string;
  sellerYear: number;
  pickupSpot: string;
  description: string;
  postedAt: string;
  imagePreview?: string;
  isMine?: boolean;
  status: 'Available' | 'Reserved' | 'Sold';
}

export interface MarketplaceInquiry {
  id: string;
  listingId: string;
  buyerName: string;
  message: string;
  offerPriceInr?: number;
  createdAt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isDemoResponse?: boolean;
  recommendations?: Array<{
    title: string;
    subtitle: string;
    route: string;
    moduleName: string;
  }>;
}

export interface AssistantConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: AssistantMessage[];
}

export interface CanteenItem {
  id: string;
  name: string;
  category: 'Breakfast' | 'Meals' | 'Snacks' | 'Beverages' | 'Desserts';
  priceInr: number;
  prepMinutes: number;
  calories: string;
  veg: boolean;
  available: boolean;
  popular?: boolean;
  description: string;
  accentTint: string;
}

export interface CanteenOrder {
  id: string;
  token: string;
  items: Array<{ itemId: string; name: string; quantity: number; priceInr: number }>;
  totalInr: number;
  status: 'Queued' | 'Preparing' | 'Ready for Pickup' | 'Collected';
  estimatedWaitMinutes: number;
  queuePosition: number;
  placedAt: string;
  counterName: string;
}

export interface SustainabilityChallenge {
  id: string;
  title: string;
  category: 'Plastic-Free' | 'Energy' | 'Mobility' | 'Campus Care';
  points: number;
  cadence: 'Daily' | 'Weekly' | 'Event';
  difficulty: 'Easy' | 'Moderate' | 'Community';
  participants: number;
  featured?: boolean;
  description: string;
  impactMetric: string;
  badgeName: string;
}

export interface ChallengeCompletion {
  id: string;
  challengeId: string;
  completedAt: string;
  pointsEarned: number;
  note: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  moduleSlug: string;
  read: boolean;
}
