import { create } from 'zustand';
import {
  demoAnnouncements,
  demoNotifications,
  demoReminders,
  demoStudentProfile,
  demoTimetable,
} from '../data/demo/studentAndAcademic';
import {
  demoCampusLocations,
  demoCampusPaths,
  demoEventRegistrations,
  demoEvents,
} from '../data/demo/campusMapAndEvents';
import {
  demoLostFoundItems,
  demoMentors,
  demoMentorshipRequests,
  demoSkillExchanges,
  demoSkillOfferings,
  demoSuggestions,
} from '../data/demo/communityConnect';
import {
  demoAssistantConversations,
  demoCanteenItems,
  demoCanteenOrders,
  demoChallengeCompletions,
  demoMarketplaceListings,
  demoSustainabilityChallenges,
  generateDemoAssistantReply,
} from '../data/demo/marketplaceAssistantCanteenGreen';
import type {
  Announcement,
  AssistantConversation,
  CampusLocation,
  CampusPath,
  CanteenItem,
  CanteenOrder,
  ChallengeCompletion,
  Event,
  EventRegistration,
  ItemClaim,
  LostFoundItem,
  MarketplaceInquiry,
  MarketplaceListing,
  Mentor,
  MentorshipRequest,
  NotificationItem,
  Reminder,
  SkillExchange,
  SkillOffering,
  StudentProfile,
  StudentSuggestion,
  SustainabilityChallenge,
  TimetableEntry,
} from '../types/campus';

interface CartLine {
  itemId: string;
  quantity: number;
}

interface CampusState {
  // Auth & Profile (Demo Session only — Supabase Auth arrives in Phase 4)
  profile: StudentProfile;
  isAuthenticatedDemo: boolean;
  setDemoAuth: (loggedIn: boolean, partialProfile?: Partial<StudentProfile>) => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Dashboard
  timetable: TimetableEntry[];
  announcements: Announcement[];
  reminders: Reminder[];
  addReminder: (title: string, dueLabel: string, priority?: 'normal' | 'high') => void;
  toggleReminder: (id: string) => void;
  removeReminder: (id: string) => void;

  // Campus Navigator
  locations: CampusLocation[];
  paths: CampusPath[];
  favoriteLocationIds: string[];
  toggleFavoriteLocation: (id: string) => void;

  // Event Radar
  events: Event[];
  savedEventIds: string[];
  eventRegistrations: EventRegistration[];
  toggleSaveEvent: (eventId: string) => void;
  registerForEvent: (eventId: string) => void;

  // Senior-Junior Connect
  mentors: Mentor[];
  mentorshipRequests: MentorshipRequest[];
  sendMentorshipRequest: (mentorId: string, topic: string, preferredSlot: string, message: string) => void;
  updateMentorshipRequestStatus: (requestId: string, status: MentorshipRequest['status']) => void;

  // SkillSwap
  skillOfferings: SkillOffering[];
  skillExchanges: SkillExchange[];
  addSkillOffering: (offering: Omit<SkillOffering, 'id' | 'studentName' | 'department' | 'year' | 'avatarInitials' | 'matchScore'>) => void;
  proposeSkillExchange: (offering: SkillOffering) => void;

  // Lost & Found
  lostFoundItems: LostFoundItem[];
  itemClaims: ItemClaim[];
  addLostFoundItem: (item: Omit<LostFoundItem, 'id' | 'status' | 'reporterName'>) => void;
  submitItemClaim: (itemId: string, verificationNote: string) => void;
  updateLostFoundStatus: (itemId: string, status: LostFoundItem['status']) => void;

  // Voice of Students
  suggestions: StudentSuggestion[];
  toggleSuggestionVote: (id: string) => void;
  addSuggestion: (data: { title: string; body: string; category: StudentSuggestion['category']; anonymous: boolean }) => void;
  updateSuggestionStatus: (id: string, status: StudentSuggestion['status'], response?: string) => void;

  // Campus Exchange
  listings: MarketplaceListing[];
  savedListingIds: string[];
  inquiries: MarketplaceInquiry[];
  toggleSaveListing: (id: string) => void;
  addListing: (listing: Omit<MarketplaceListing, 'id' | 'sellerName' | 'sellerDept' | 'sellerYear' | 'postedAt' | 'isMine' | 'status'>) => void;
  sendListingInquiry: (listingId: string, message: string, offerPriceInr?: number) => void;
  updateListingStatus: (listingId: string, status: MarketplaceListing['status']) => void;

  // AI Campus Assistant
  conversations: AssistantConversation[];
  activeConversationId: string;
  selectConversation: (id: string) => void;
  createConversation: () => string;
  sendAssistantPrompt: (prompt: string) => void;

  // Smart Canteen Queue
  canteenItems: CanteenItem[];
  cart: CartLine[];
  canteenOrders: CanteenOrder[];
  addToCart: (itemId: string) => void;
  updateCartQty: (itemId: string, delta: number) => void;
  clearCart: () => void;
  placeSimulatedOrder: () => CanteenOrder | null;
  advanceSimulatedOrderStatus: (orderId: string) => void;

  // Green Campus Challenge
  challenges: SustainabilityChallenge[];
  joinedChallengeIds: string[];
  challengeCompletions: ChallengeCompletion[];
  joinChallenge: (id: string) => void;
  completeChallenge: (id: string, note: string) => void;
}

export const useCampusStore = create<CampusState>((set, get) => ({
  profile: demoStudentProfile,
  isAuthenticatedDemo: true,
  setDemoAuth: (loggedIn, partialProfile) =>
    set((s) => ({
      isAuthenticatedDemo: loggedIn,
      profile: partialProfile ? { ...s.profile, ...partialProfile, isDemoSession: true } : s.profile,
    })),
  updateProfile: (updates) => set((s) => ({ profile: { ...s.profile, ...updates } })),

  notifications: demoNotifications,
  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

  timetable: demoTimetable,
  announcements: demoAnnouncements,
  reminders: demoReminders,
  addReminder: (title, dueLabel, priority = 'normal') =>
    set((s) => ({
      reminders: [
        {
          id: `rem-${Date.now()}`,
          title,
          dueLabel: dueLabel || 'Upcoming',
          priority,
          completed: false,
        },
        ...s.reminders,
      ],
    })),
  toggleReminder: (id) =>
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r)),
    })),
  removeReminder: (id) =>
    set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

  locations: demoCampusLocations,
  paths: demoCampusPaths,
  favoriteLocationIds: ['loc-innovation', 'loc-library'],
  toggleFavoriteLocation: (id) =>
    set((s) => ({
      favoriteLocationIds: s.favoriteLocationIds.includes(id)
        ? s.favoriteLocationIds.filter((x) => x !== id)
        : [...s.favoriteLocationIds, id],
    })),

  events: demoEvents,
  savedEventIds: ['evt-01', 'evt-02'],
  eventRegistrations: demoEventRegistrations,
  toggleSaveEvent: (eventId) =>
    set((s) => ({
      savedEventIds: s.savedEventIds.includes(eventId)
        ? s.savedEventIds.filter((x) => x !== eventId)
        : [...s.savedEventIds, eventId],
    })),
  registerForEvent: (eventId) =>
    set((s) => {
      if (s.eventRegistrations.some((r) => r.eventId === eventId)) return s;
      return {
        eventRegistrations: [
          {
            id: `reg-${Date.now()}`,
            eventId,
            studentId: s.profile.id,
            registeredAt: 'Just now (Demo)',
            status: 'Confirmed (Demo)',
          },
          ...s.eventRegistrations,
        ],
        events: s.events.map((ev) =>
          ev.id === eventId ? { ...ev, registeredCount: Math.min(ev.capacity, ev.registeredCount + 1) } : ev,
        ),
      };
    }),

  mentors: demoMentors,
  mentorshipRequests: demoMentorshipRequests,
  sendMentorshipRequest: (mentorId, topic, preferredSlot, message) =>
    set((s) => ({
      mentorshipRequests: [
        {
          id: `mreq-${Date.now()}`,
          mentorId,
          studentName: s.profile.name,
          studentDept: `${s.profile.department.split(' ')[0]} · Year ${s.profile.year}`,
          direction: 'outgoing',
          topic,
          message,
          preferredSlot,
          status: 'Pending',
          createdAt: 'Just now (Demo)',
        },
        ...s.mentorshipRequests,
      ],
    })),
  updateMentorshipRequestStatus: (requestId, status) =>
    set((s) => ({
      mentorshipRequests: s.mentorshipRequests.map((r) => (r.id === requestId ? { ...r, status } : r)),
    })),

  skillOfferings: demoSkillOfferings,
  skillExchanges: demoSkillExchanges,
  addSkillOffering: (offering) =>
    set((s) => ({
      skillOfferings: [
        {
          ...offering,
          id: `sk-${Date.now()}`,
          studentName: s.profile.name,
          department: `${s.profile.department.split(' ')[0]} · Year ${s.profile.year}`,
          year: s.profile.year,
          avatarInitials: s.profile.avatarInitials,
          matchScore: 90,
        },
        ...s.skillOfferings,
      ],
    })),
  proposeSkillExchange: (offering) =>
    set((s) => ({
      skillExchanges: [
        {
          id: `ex-${Date.now()}`,
          partnerName: offering.studentName,
          partnerDept: offering.department,
          youOffer: offering.wantSkill,
          youLearn: offering.offerSkill,
          status: 'Pending',
          nextSession: `Proposed: ${offering.availability}`,
          sessionsDone: 0,
          totalSessions: 4,
        },
        ...s.skillExchanges,
      ],
    })),

  lostFoundItems: demoLostFoundItems,
  itemClaims: [],
  addLostFoundItem: (item) =>
    set((s) => ({
      lostFoundItems: [
        {
          ...item,
          id: `lf-${Date.now()}`,
          status: item.kind === 'lost' ? 'Lost' : 'Found',
          reporterName: s.profile.name,
        },
        ...s.lostFoundItems,
      ],
    })),
  submitItemClaim: (itemId, verificationNote) =>
    set((s) => ({
      itemClaims: [
        {
          id: `claim-${Date.now()}`,
          itemId,
          claimantName: s.profile.name,
          verificationNote,
          submittedAt: 'Just now (Demo)',
          status: 'Pending Review (Demo)',
        },
        ...s.itemClaims,
      ],
      lostFoundItems: s.lostFoundItems.map((it) =>
        it.id === itemId ? { ...it, status: 'Claimed' } : it,
      ),
    })),
  updateLostFoundStatus: (itemId, status) =>
    set((s) => ({
      lostFoundItems: s.lostFoundItems.map((it) => (it.id === itemId ? { ...it, status } : it)),
    })),

  suggestions: demoSuggestions,
  toggleSuggestionVote: (id) =>
    set((s) => ({
      suggestions: s.suggestions.map((sg) =>
        sg.id === id
          ? { ...sg, hasVoted: !sg.hasVoted, votes: sg.hasVoted ? sg.votes - 1 : sg.votes + 1 }
          : sg,
      ),
    })),
  addSuggestion: ({ title, body, category, anonymous }) =>
    set((s) => ({
      suggestions: [
        {
          id: `sug-${Date.now()}`,
          title,
          body,
          category,
          anonymous,
          authorLabel: anonymous ? 'Anonymous Student' : `${s.profile.name} · Year ${s.profile.year}`,
          createdAt: 'Just now (Demo)',
          votes: 1,
          hasVoted: true,
          status: 'Under Review',
          isMine: true,
        },
        ...s.suggestions,
      ],
    })),
  updateSuggestionStatus: (id, status, response) =>
    set((s) => ({
      suggestions: s.suggestions.map((sg) =>
        sg.id === id
          ? {
              ...sg,
              status,
              adminResponse: response
                ? { responder: 'Campus Admin (Demo)', message: response, respondedAt: 'Just now' }
                : sg.adminResponse,
            }
          : sg,
      ),
    })),

  listings: demoMarketplaceListings,
  savedListingIds: ['mkt-01'],
  inquiries: [],
  toggleSaveListing: (id) =>
    set((s) => ({
      savedListingIds: s.savedListingIds.includes(id)
        ? s.savedListingIds.filter((x) => x !== id)
        : [...s.savedListingIds, id],
    })),
  addListing: (listing) =>
    set((s) => ({
      listings: [
        {
          ...listing,
          id: `mkt-${Date.now()}`,
          sellerName: s.profile.name,
          sellerDept: `${s.profile.department.split(' ')[0]} · Year ${s.profile.year}`,
          sellerYear: s.profile.year,
          postedAt: 'Just now (Demo)',
          isMine: true,
          status: 'Available',
        },
        ...s.listings,
      ],
    })),
  sendListingInquiry: (listingId, message, offerPriceInr) =>
    set((s) => ({
      inquiries: [
        {
          id: `inq-${Date.now()}`,
          listingId,
          buyerName: s.profile.name,
          message,
          offerPriceInr,
          createdAt: 'Just now (Demo)',
        },
        ...s.inquiries,
      ],
    })),
  updateListingStatus: (listingId, status) =>
    set((s) => ({
      listings: s.listings.map((l) => (l.id === listingId ? { ...l, status } : l)),
    })),

  conversations: demoAssistantConversations,
  activeConversationId: demoAssistantConversations[0].id,
  selectConversation: (id) => set({ activeConversationId: id }),
  createConversation: () => {
    const id = `conv-${Date.now()}`;
    set((s) => ({
      conversations: [
        { id, title: 'New campus inquiry', updatedAt: 'Just now', messages: [] },
        ...s.conversations,
      ],
      activeConversationId: id,
    }));
    return id;
  },
  sendAssistantPrompt: (prompt) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const { activeConversationId } = get();
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const reply = generateDemoAssistantReply(trimmed);
    set((s) => ({
      conversations: s.conversations.map((c) => {
        if (c.id !== activeConversationId) return c;
        const isFirst = c.messages.length === 0;
        return {
          ...c,
          title: isFirst ? trimmed.slice(0, 36) + (trimmed.length > 36 ? '…' : '') : c.title,
          updatedAt: `Today · ${now}`,
          messages: [
            ...c.messages,
            { id: `u-${Date.now()}`, role: 'user', content: trimmed, timestamp: now },
            {
              id: `a-${Date.now() + 1}`,
              role: 'assistant',
              content: reply.content,
              timestamp: now,
              isDemoResponse: true,
              recommendations: reply.recommendations,
            },
          ],
        };
      }),
    }));
  },

  canteenItems: demoCanteenItems,
  cart: [{ itemId: 'food-05', quantity: 1 }],
  canteenOrders: demoCanteenOrders,
  addToCart: (itemId) =>
    set((s) => {
      const existing = s.cart.find((l) => l.itemId === itemId);
      if (existing) {
        return {
          cart: s.cart.map((l) => (l.itemId === itemId ? { ...l, quantity: l.quantity + 1 } : l)),
        };
      }
      return { cart: [...s.cart, { itemId, quantity: 1 }] };
    }),
  updateCartQty: (itemId, delta) =>
    set((s) => ({
      cart: s.cart
        .map((l) => (l.itemId === itemId ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0),
    })),
  clearCart: () => set({ cart: [] }),
  placeSimulatedOrder: () => {
    const { cart, canteenItems } = get();
    if (cart.length === 0) return null;
    const lines = cart
      .map((c) => {
        const item = canteenItems.find((i) => i.id === c.itemId);
        return item ? { itemId: item.id, name: item.name, quantity: c.quantity, priceInr: item.priceInr } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    const totalInr = lines.reduce((sum, l) => sum + l.priceInr * l.quantity, 0);
    const maxPrep = Math.max(
      ...cart.map((c) => canteenItems.find((i) => i.id === c.itemId)?.prepMinutes ?? 5),
    );
    const tokenNum = 120 + get().canteenOrders.length;
    const order: CanteenOrder = {
      id: `ord-${Date.now()}`,
      token: `#C-${tokenNum}`,
      items: lines,
      totalInr,
      status: 'Queued',
      estimatedWaitMinutes: maxPrep + 3,
      queuePosition: 4,
      placedAt: 'Just now (Simulated)',
      counterName: 'Counter 2 · Express Tiffin',
    };
    set((s) => ({
      canteenOrders: [order, ...s.canteenOrders],
      cart: [],
    }));
    return order;
  },
  advanceSimulatedOrderStatus: (orderId) =>
    set((s) => ({
      canteenOrders: s.canteenOrders.map((o) => {
        if (o.id !== orderId) return o;
        const nextMap: Record<CanteenOrder['status'], CanteenOrder['status']> = {
          Queued: 'Preparing',
          Preparing: 'Ready for Pickup',
          'Ready for Pickup': 'Collected',
          Collected: 'Collected',
        };
        const nextStatus = nextMap[o.status];
        return {
          ...o,
          status: nextStatus,
          queuePosition: nextStatus === 'Queued' ? o.queuePosition : nextStatus === 'Preparing' ? 2 : 0,
          estimatedWaitMinutes: nextStatus === 'Preparing' ? 4 : 0,
        };
      }),
    })),

  challenges: demoSustainabilityChallenges,
  joinedChallengeIds: ['sus-01', 'sus-02', 'sus-04'],
  challengeCompletions: demoChallengeCompletions,
  joinChallenge: (id) =>
    set((s) => ({
      joinedChallengeIds: s.joinedChallengeIds.includes(id)
        ? s.joinedChallengeIds
        : [...s.joinedChallengeIds, id],
    })),
  completeChallenge: (id, note) =>
    set((s) => {
      const challenge = s.challenges.find((c) => c.id === id);
      if (!challenge) return s;
      return {
        joinedChallengeIds: s.joinedChallengeIds.includes(id)
          ? s.joinedChallengeIds
          : [...s.joinedChallengeIds, id],
        challengeCompletions: [
          {
            id: `comp-${Date.now()}`,
            challengeId: id,
            completedAt: 'Just now (Demo)',
            pointsEarned: challenge.points,
            note: note || `Logged ${challenge.title}`,
          },
          ...s.challengeCompletions,
        ],
        profile: {
          ...s.profile,
          sustainabilityPoints: s.profile.sustainabilityPoints + challenge.points,
        },
      };
    }),
}));
