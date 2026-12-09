// Centralized configuration & single source of truth for KEC IEEE SB public content.
// Update time-sensitive settings, membership tariff/UPI info, and announcements here
// or via the /api/settings backend endpoint.

export const BRANCH_INFO = {
  name: 'IEEE Kongu Engineering College Student Branch',
  shortName: 'KEC IEEE SB',
  branchCode: '30041',
  section: 'IEEE Madras Section (Region 10)',
  charteredYear: 2015,
  institution: 'Kongu Engineering College (Autonomous)',
  location: 'Perundurai, Erode - 638060, Tamil Nadu, India',
  email: 'ieee@kongu.edu',
  phone: '+91 4294 226555',
};

// Single source of truth for branch statistics across Home, Events, Achievements, and About pages.
// Remote values from /api/settings (or localStorage) override these defaults when configured.
export const SITE_STATS_META = {
  asOfLabel: 'Figures as of May 2026 (Academic Year 2025–26 branch records)',
  defaultStats: {
    members: '45',
    events: '75+',
    awards: '18+',
    papers: '3+',
    chapters: '6',
    yearsActive: String(Math.max(1, new Date().getFullYear() - 2015)),
  },
};

// Structured default announcements with optional ISO expiry dates (YYYY-MM-DD).
// Past/expired items are automatically filtered out on the frontend.
export const DEFAULT_TICKER_NOTICES = [
  {
    id: 'membership-open',
    text: 'KEC IEEE Student Branch membership registration is open — apply online for the current academic cycle.',
    link: '/request/membership',
    expiresAt: '2027-05-31',
  },
  {
    id: 'societies-active',
    text: 'Explore 6 active technical societies at KEC IEEE SB: APS, CS, WIE, RAS, PES, and ComSoc.',
    link: '/execomm/ap-s',
    expiresAt: null,
  },
  {
    id: 'media-resources',
    text: 'Browse society newsletters, event photo logs, and student research abstracts in our Media Center.',
    link: '/media',
    expiresAt: null,
  },
];

// Membership payment & privacy configuration (overridable from /api/settings key: ieee_membership_config)
export const DEFAULT_MEMBERSHIP_CONFIG = {
  feeDisplay: 'Rs. 1,560/-',
  feeConfirmationNote:
    'Fee shown reflects the branch portal configuration. Please confirm the current annual IEEE Student Membership rate with the Branch Treasurer (ieee@kongu.edu) prior to payment if you are unsure.',
  upiId: 'priyanandhakumar0000@okaxis',
  qrImage: '/membership_qr.png',
  qrAlt: 'UPI payment QR code for KEC IEEE Student Branch membership registration',
  paymentInstructions: [
    'Scan the UPI QR code or transfer the membership fee to the configured UPI ID using any UPI app.',
    'Confirm the payee name and amount in your UPI app before authorizing the transfer.',
    'Note the 12-digit UPI Transaction / UTR ID and save a clear screenshot or PDF receipt.',
    'Upload your payment proof (JPG, PNG, WebP, or PDF, maximum 5 MB) below and submit the form.',
  ],
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB
  maxFileSizeLabel: '5 MB',
  acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
  privacyNotice: {
    title: 'Privacy & Data Handling Notice',
    purpose:
      'Your student details (name, roll number, year, department), email/phone contacts, and payment transaction proof are collected strictly to verify fee payment, register your IEEE Student Branch membership, and communicate official branch updates.',
    access:
      'Submitted information and payment proofs are accessed only by authorized KEC IEEE Student Branch Executive Committee coordinators (Membership Coordinator, Treasurer, Secretary, Branch Chair) and the Faculty Branch Counselor.',
    retention:
      'Registration details and verification proofs are retained for the active academic membership year (up to 12 months) and routine student branch audit records. To request updates or deletion after verification, contact ieee@kongu.edu.',
  },
};

export const DEFAULT_REQUEST_FORMS = [
  {
    id: 1,
    form_name: 'Event Pre-Proposal',
    route_slug: 'event-pre-proposal',
    google_form_url: '',
    description: 'Submit event details, dates, speakers, and budget estimates for verification and approval.',
    category: 'Event Management',
    display_order: 1,
    is_active: true,
  },
  {
    id: 2,
    form_name: 'Bill Settlement',
    route_slug: 'bill-settlement',
    google_form_url: '',
    description: 'Submit final expense sheets, vouchers, invoice scans, and bank details for event accounts closure.',
    category: 'Finance',
    display_order: 2,
    is_active: true,
  },
  {
    id: 3,
    form_name: 'Membership',
    route_slug: 'membership',
    google_form_url: '',
    description: 'Register for IEEE KEC SB membership. Fill in your student details, review payment instructions, and submit your transaction proof.',
    category: 'Membership',
    display_order: 3,
    is_active: true,
  },
];

// Concise, codebase-grounded description of the website portal
export const PORTAL_ABOUT_INFO = {
  title: 'About This Website Portal',
  purpose:
    'This official web portal serves as the central information and workflow hub for the IEEE Kongu Engineering College Student Branch (Branch Code: 30041, IEEE Madras Section). It connects students with technical societies, upcoming events, publications, branch records, and membership registration.',
  intendedUsers: [
    'KEC students & prospective members exploring technical chapters and applying for IEEE membership.',
    'Student branch coordinators & faculty advisors submitting Event Pre-Proposals and Bill Settlements.',
    'Alumni, visitors, and academic partners reviewing branch events, research abstracts, newsletters, and contact channels.',
  ],
  features: [
    'Upcoming and past event listings with automatic date status, category filtering, and registration links',
    'Dedicated pages for 6 technical societies/affinity groups (APS, CS, WIE, RAS, PES, ComSoc) and ExeComm rosters',
    'Online Membership Registration, Event Pre-Proposal, and Bill Settlement submission forms',
    'Media & Publications Center featuring photo albums, YouTube highlight videos, society newsletters, and research paper abstracts',
    'Documents Repository, verified branch Achievements, interactive Branch Assistant, and Contact & Campus Map',
  ],
  technologies: [
    'React 19, React Router v7, and Vite 8 for the public frontend',
    'Lucide React icons and custom responsive CSS variables',
    'Node.js & Express REST API (/api/*) with MongoDB & Mongoose persistence',
    'Helmet, CORS, express-rate-limit, express-mongo-sanitize, and JWT authentication on backend routes',
    'Vercel service routing configuration for frontend, admin, and backend deployment',
  ],
};
