import type {
  AssistantConversation,
  CanteenItem,
  CanteenOrder,
  ChallengeCompletion,
  MarketplaceListing,
  SustainabilityChallenge,
} from '../../types/campus';

export const demoMarketplaceListings: MarketplaceListing[] = [
  {
    id: 'mkt-01',
    title: 'Introduction to Algorithms (CLRS, 4th Ed. Paperback)',
    category: 'Textbooks',
    priceInr: 550,
    originalPriceInr: 1190,
    condition: 'Like New',
    sellerName: 'Aditya Menon',
    sellerDept: 'CSE · 4th Year',
    sellerYear: 4,
    pickupSpot: 'Central Library Steps',
    description: 'Clean copy with zero highlighter marks. Used for CS204 Data Structures.',
    postedAt: '3 hours ago',
    status: 'Available',
  },
  {
    id: 'mkt-02',
    title: 'Casio fx-991CW Scientific Calculator',
    category: 'Calculators',
    priceInr: 850,
    originalPriceInr: 1495,
    condition: 'Like New',
    sellerName: 'Diya Kulkarni',
    sellerDept: 'ECE · 3rd Year',
    sellerYear: 3,
    pickupSpot: 'Academic Block A',
    description: 'Works flawlessly for engineering math and circuit analysis exams. Includes protective case.',
    postedAt: 'Yesterday',
    status: 'Available',
  },
  {
    id: 'mkt-03',
    title: 'Logitech Pebble Wireless Mouse + Desk Mat',
    category: 'Electronics',
    priceInr: 950,
    originalPriceInr: 1850,
    condition: 'Good',
    sellerName: 'Siddharth Jain',
    sellerDept: 'Design · 3rd Year',
    sellerYear: 3,
    pickupSpot: 'Innovation Wing Lobby',
    description: 'Quiet-click Bluetooth mouse in graphite along with a dark felt 70x30cm desk pad.',
    postedAt: '2 days ago',
    status: 'Available',
  },
  {
    id: 'mkt-04',
    title: 'Engineering Drawing & Drafting Kit (Complete)',
    category: 'Stationery',
    priceInr: 320,
    originalPriceInr: 680,
    condition: 'Good',
    sellerName: 'Karthik Rao',
    sellerDept: 'Mechanical · 2nd Year',
    sellerYear: 2,
    pickupSpot: 'North Residence Quad',
    description: 'Includes mini-drafter, French curves, compass box, and cylindrical sheet tube.',
    postedAt: '3 days ago',
    status: 'Available',
  },
  {
    id: 'mkt-05',
    title: 'USB-C Rechargeable Minimal Study Lamp',
    category: 'College essentials',
    priceInr: 480,
    originalPriceInr: 999,
    condition: 'Like New',
    sellerName: 'Aarav Kulkarni',
    sellerDept: 'CSE · 2nd Year',
    sellerYear: 2,
    pickupSpot: 'North Residence Quad',
    description: 'Three warm-to-cool color temperatures with flicker-free dimming for late reading.',
    postedAt: '4 days ago',
    isMine: true,
    status: 'Available',
  },
];

export const demoAssistantConversations: AssistantConversation[] = [
  {
    id: 'conv-01',
    title: 'Campus orientation & lab locations',
    updatedAt: 'Today · 09:40 AM',
    messages: [
      {
        id: 'msg-01',
        role: 'user',
        content: 'Where is the Python laboratory?',
        timestamp: '09:40 AM',
      },
      {
        id: 'msg-02',
        role: 'assistant',
        content:
          'Demo Response: Your Python Lab (CS212) is in Room 204 on Floor 2 of the Innovation Wing — about a 3-minute accessible walk from Academic Block A. You can preview the exact walking route in Campus Navigator.',
        timestamp: '09:40 AM',
        isDemoResponse: true,
        recommendations: [
          {
            title: 'Innovation Wing · Room 204',
            subtitle: '3 min walk from Block A · Open 8 AM–10 PM',
            route: '/modules/campus-navigator',
            moduleName: 'Campus Navigator',
          },
          {
            title: 'Python Lab Schedule',
            subtitle: 'Mon 10:30 AM & Thu 10:00 AM',
            route: '/modules/student-dashboard',
            moduleName: 'Student Dashboard',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-02',
    title: 'Senior mentorship & Friday events',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg-03',
        role: 'user',
        content: 'How can I find a senior mentor?',
        timestamp: 'Yesterday · 06:10 PM',
      },
      {
        id: 'msg-04',
        role: 'assistant',
        content:
          'Demo Response: Open Senior-Junior Connect to filter fourth-year mentors by department and skills. Rhea Sengupta (96% match) has Friday office hours available for Systems and HCI guidance.',
        timestamp: 'Yesterday · 06:10 PM',
        isDemoResponse: true,
        recommendations: [
          {
            title: 'Rhea Sengupta · 4th Year CSE',
            subtitle: '96% Match · Available Fri 3:00 PM',
            route: '/modules/senior-junior-connect',
            moduleName: 'Senior-Junior Connect',
          },
        ],
      },
    ],
  },
];

export function generateDemoAssistantReply(prompt: string): {
  content: string;
  recommendations: AssistantConversation['messages'][number]['recommendations'];
} {
  const q = prompt.toLowerCase();
  if (q.includes('python') || q.includes('lab') || q.includes('where') || q.includes('room')) {
    return {
      content:
        'Demo Response: The Python Laboratory is located in Room 204, Floor 2 of the Innovation Wing. Data Structures lectures take place in Room 101, Academic Block A. Open Campus Navigator for the highlighted path.',
      recommendations: [
        {
          title: 'Open Route to Room 204',
          subtitle: 'Innovation Wing · 210m from Block A',
          route: '/modules/campus-navigator',
          moduleName: 'Campus Navigator',
        },
      ],
    };
  }
  if (q.includes('event') || q.includes('week') || q.includes('workshop') || q.includes('hackathon')) {
    return {
      content:
        'Demo Response: Three standout campus events are lined up this week: Spatial Systems Tech Workshop on Friday (11 AM, Luminance Auditorium), Winter Acoustic Evening on Saturday, and CampusHack 48 starting Sunday.',
      recommendations: [
        {
          title: 'Spatial Systems Tech Workshop',
          subtitle: 'Fri 11 Dec · Luminance Auditorium',
          route: '/modules/event-radar',
          moduleName: 'Event Radar',
        },
      ],
    };
  }
  if (q.includes('mentor') || q.includes('senior')) {
    return {
      content:
        'Demo Response: You currently have a 96% demo match with Rhea Sengupta (4th Year CSE) and 92% with Nandini Krishnan (Design). You can inspect their availability and send a mentorship request in Senior-Junior Connect.',
      recommendations: [
        {
          title: 'Explore Mentors',
          subtitle: '3 mentors match your CSE & HCI interests',
          route: '/modules/senior-junior-connect',
          moduleName: 'Senior-Junior Connect',
        },
      ],
    };
  }
  if (q.includes('canteen') || q.includes('menu') || q.includes('food') || q.includes('lunch')) {
    return {
      content:
        'Demo Response: Today’s simulated canteen specials include Masala Dosa (₹55), Paneer Kathi Roll (₹85), Millet Khichdi Bowl (₹95), and Madras Filter Coffee (₹25). Simulated queue wait time is around 6–9 minutes.',
      recommendations: [
        {
          title: 'View Smart Canteen Queue',
          subtitle: 'Simulated wait: ~7 mins at Counter 2',
          route: '/modules/smart-canteen-queue',
          moduleName: 'Smart Canteen Queue',
        },
      ],
    };
  }
  return {
    content:
      'Demo Response: This preview assistant connects to CampusMate’s local demonstration dataset (live AI API integration arrives in Phase 4). Try asking about the Python lab location, weekly events, mentors, academic resources, or today’s canteen menu.',
    recommendations: [
      {
        title: 'Student Dashboard',
        subtitle: 'View today’s classes and reminders',
        route: '/modules/student-dashboard',
        moduleName: 'Student Dashboard',
      },
      {
        title: 'SkillSwap Directory',
        subtitle: 'Trade skills with fellow students',
        route: '/modules/skillswap',
        moduleName: 'SkillSwap',
      },
    ],
  };
}

export const demoCanteenItems: CanteenItem[] = [
  {
    id: 'food-01',
    name: 'Crispy Masala Dosa & Coconut Chutney',
    category: 'Breakfast',
    priceInr: 55,
    prepMinutes: 6,
    calories: '380 kcal',
    veg: true,
    available: true,
    popular: true,
    description: 'Golden fermented rice crepe stuffed with spiced potato masala and served with sambar.',
    accentTint: '#FFB08F',
  },
  {
    id: 'food-02',
    name: 'South Indian Mini Thali',
    category: 'Meals',
    priceInr: 110,
    prepMinutes: 8,
    calories: '620 kcal',
    veg: true,
    available: true,
    popular: true,
    description: 'Steamed rice, two chapatis, dal tadka, seasonal poriyal, curd, and papad.',
    accentTint: '#F4CF85',
  },
  {
    id: 'food-03',
    name: 'Chargrilled Paneer Kathi Roll',
    category: 'Snacks',
    priceInr: 85,
    prepMinutes: 7,
    calories: '440 kcal',
    veg: true,
    available: true,
    popular: true,
    description: 'Whole-wheat paratha wrapped around smoky marinated paneer, mint chutney, and pickled onions.',
    accentTint: '#FFA979',
  },
  {
    id: 'food-04',
    name: 'Millet & Roasted Veg Harvest Bowl',
    category: 'Meals',
    priceInr: 95,
    prepMinutes: 9,
    calories: '410 kcal',
    veg: true,
    available: true,
    description: 'Foxtail millet tossed with roasted chickpeas, greens, and lemon-tahini drizzle.',
    accentTint: '#B3D991',
  },
  {
    id: 'food-05',
    name: 'Madras Filter Coffee',
    category: 'Beverages',
    priceInr: 25,
    prepMinutes: 3,
    calories: '85 kcal',
    veg: true,
    available: true,
    popular: true,
    description: 'Slow-dripped chicory-coffee decoction frothed in traditional brass tumbler.',
    accentTint: '#D4ACFF',
  },
  {
    id: 'food-06',
    name: 'Samosa Chaat (2 pcs)',
    category: 'Snacks',
    priceInr: 45,
    prepMinutes: 4,
    calories: '340 kcal',
    veg: true,
    available: true,
    description: 'Crisp potato samosas topped with spiced chickpeas, tamarind, and yogurt.',
    accentTint: '#F3A0C0',
  },
  {
    id: 'food-07',
    name: 'Cold Brew Tonic & Mint',
    category: 'Beverages',
    priceInr: 60,
    prepMinutes: 2,
    calories: '45 kcal',
    veg: true,
    available: true,
    description: '16-hour Chikmagalur cold brew layered over chilled botanical tonic.',
    accentTint: '#85CAFF',
  },
  {
    id: 'food-08',
    name: 'Warm Gulab Jamun (2 pcs)',
    category: 'Desserts',
    priceInr: 40,
    prepMinutes: 2,
    calories: '290 kcal',
    veg: true,
    available: true,
    description: 'Cardamom-infused milk dumplings steeped in saffron rose syrup.',
    accentTint: '#F4CF85',
  },
];

export const demoCanteenOrders: CanteenOrder[] = [
  {
    id: 'ord-01',
    token: '#C-118',
    items: [
      { itemId: 'food-01', name: 'Crispy Masala Dosa & Coconut Chutney', quantity: 1, priceInr: 55 },
      { itemId: 'food-05', name: 'Madras Filter Coffee', quantity: 1, priceInr: 25 },
    ],
    totalInr: 80,
    status: 'Preparing',
    estimatedWaitMinutes: 5,
    queuePosition: 3,
    placedAt: '12:42 PM (Simulated)',
    counterName: 'Counter 2 · Express Tiffin',
  },
  {
    id: 'ord-00',
    token: '#C-094',
    items: [{ itemId: 'food-03', name: 'Chargrilled Paneer Kathi Roll', quantity: 1, priceInr: 85 }],
    totalInr: 85,
    status: 'Collected',
    estimatedWaitMinutes: 0,
    queuePosition: 0,
    placedAt: 'Yesterday · 01:15 PM',
    counterName: 'Counter 1 · Grill',
  },
];

export const demoSustainabilityChallenges: SustainabilityChallenge[] = [
  {
    id: 'sus-01',
    title: 'Zero Single-Use Plastic Week',
    category: 'Plastic-Free',
    points: 120,
    cadence: 'Weekly',
    difficulty: 'Easy',
    participants: 318,
    featured: true,
    description: 'Carry your own tiffin box or tumbler to the Atrium Canteen and decline disposable cutlery all week.',
    impactMetric: 'Saves ~1.4 kg plastic waste per student/month',
    badgeName: 'Plastic-Free Pioneer',
  },
  {
    id: 'sus-02',
    title: 'Bring a Reusable Water Bottle',
    category: 'Plastic-Free',
    points: 40,
    cadence: 'Daily',
    difficulty: 'Easy',
    participants: 540,
    description: 'Refill at campus hydration stations across Block A, Library, and Innovation Wing.',
    impactMetric: 'Eliminates 14 PET bottles/week across floor cohorts',
    badgeName: 'Refill Steward',
  },
  {
    id: 'sus-03',
    title: 'Cycle or Walk Between Residence & Academic Blocks',
    category: 'Mobility',
    points: 75,
    cadence: 'Weekly',
    difficulty: 'Moderate',
    participants: 214,
    description: 'Log five emission-free campus commutes using the shaded pedestrian corridor or bicycle dock.',
    impactMetric: 'Cuts ~3.2 kg CO₂e per week',
    badgeName: 'Clean Commuter',
  },
  {
    id: 'sus-04',
    title: 'Lab & Studio Power-Down Pledge',
    category: 'Energy',
    points: 60,
    cadence: 'Daily',
    difficulty: 'Easy',
    participants: 189,
    description: 'Switch off idle monitors, AC zones, and task lights when leaving Innovation Wing workstations.',
    impactMetric: 'Reduces evening standby draw by 18%',
    badgeName: 'Grid Guardian',
  },
  {
    id: 'sus-05',
    title: 'Saturday North Quad Campus Cleanup',
    category: 'Campus Care',
    points: 150,
    cadence: 'Event',
    difficulty: 'Community',
    participants: 96,
    description: 'Join EcoSphere at 8:00 AM for sorted waste auditing and green-corridor planting.',
    impactMetric: '40+ kg recyclables sorted per drive',
    badgeName: 'Earth Steward',
  },
];

export const demoChallengeCompletions: ChallengeCompletion[] = [
  {
    id: 'comp-01',
    challengeId: 'sus-02',
    completedAt: 'Today · 09:15 AM',
    pointsEarned: 40,
    note: 'Refilled at Innovation Wing Floor 2 hydration point.',
  },
  {
    id: 'comp-02',
    challengeId: 'sus-04',
    completedAt: 'Yesterday · 08:30 PM',
    pointsEarned: 60,
    note: 'Powered down workstation cluster B after HCI studio.',
  },
];

export const demoSustainabilityLeaderboard = [
  { rank: 1, name: 'Sana Merchant', dept: 'Mechanical · 4th Year', points: 790, badge: 'Earth Steward' },
  { rank: 2, name: 'Meera Thomas', dept: 'Mathematics · 4th Year', points: 645, badge: 'Clean Commuter' },
  { rank: 3, name: 'Nandini Krishnan', dept: 'Design · 3rd Year', points: 580, badge: 'Plastic-Free Pioneer' },
  { rank: 4, name: 'Aarav Kulkarni (You)', dept: 'CSE · 2nd Year', points: 420, badge: 'Refill Steward' },
  { rank: 5, name: 'Kabir Malhotra', dept: 'ECE · 4th Year', points: 390, badge: 'Grid Guardian' },
];
