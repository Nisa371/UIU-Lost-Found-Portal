import type {
  Category,
  ChatMessage,
  ChatThread,
  Claim,
  ClaimDispute,
  Item,
  ItemImage,
  User,
} from '@/types';

function makeSvgThumb(label: string, bg: string, fg: string): string {
  const safeLabel = label.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="${bg}"/><rect x="32" y="32" width="576" height="336" rx="24" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="3"/><text x="320" y="196" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="30" font-weight="700" fill="${fg}">${safeLabel}</text><text x="320" y="236" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="16" fill="${fg}" fill-opacity="0.65">UIU Lost &amp; Found Preview</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface StoredChatThread {
  id: string;
  itemId: string;
  claimId?: string;
  participantIds: [string, string];
  createdAt: string;
}

export interface MockDbState {
  users: User[];
  categories: Category[];
  items: Item[];
  claims: Claim[];
  disputes: ClaimDispute[];
  threads: StoredChatThread[];
  messages: ChatMessage[];
  uploadedImages: Record<string, ItemImage>;
  currentUserId: string | null;
}

export const SEED_USERS: User[] = [
   
  {
    id: 'usr_student_1',
    universityId: '011221001',
    fullName: 'Nisa Rahman',
    email: 'student@uiu.ac.bd',
    department: 'CSE',
    role: 'STUDENT_STAFF',
  },
  {
    id: 'usr_staff_1',
    universityId: 'EMP-204',
    fullName: 'Tanvir Ahmed',
    email: 'staff@uiu.ac.bd',
    department: 'EEE',
    role: 'STUDENT_STAFF',
  },
  {
    id: 'usr_student_2',
    universityId: '011222045',
    fullName: 'Farhana Islam',
    email: 'farhana@uiu.ac.bd',
    department: 'BBA',
    role: 'STUDENT_STAFF',
  },
  {
    id: 'usr_admin_1',
    universityId: 'ADM-001',
    fullName: 'Dr. Kamal Hossain',
    email: 'admin@uiu.ac.bd',
    department: 'Student Affairs',
    role: 'ADMIN',
  },
  {
  id: 'usr_student_3',
  universityId: '011223099',
  fullName: 'Rafiq Hasan',
  email: 'rafiq@uiu.ac.bd',
  department: 'CSE',
  role: 'STUDENT_STAFF', // অথবা 'ADMIN'
  },
 
];

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat_elec',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Laptops, earbuds, calculators, chargers, and USB drives.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_docs',
    name: 'Documents & IDs',
    slug: 'documents-ids',
    description: 'Student ID cards, library cards, certificates, and folders.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_acc',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Glasses, watches, umbrellas, and jewelry.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_bags',
    name: 'Bags & Wallets',
    slug: 'bags-wallets',
    description: 'Backpacks, purses, wallets, and pencil pouches.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_books',
    name: 'Books & Stationery',
    slug: 'books-stationery',
    description: 'Textbooks, lab manuals, notebooks, and drawing tools.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_keys',
    name: 'Keys',
    slug: 'keys',
    description: 'Room keys, locker keys, bike keys, and keychains.',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'cat_sports',
    name: 'Sports Gear',
    slug: 'sports-gear',
    description: 'Rackets, water bottles, and gym gear (archived category).',
    isActive: false,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-08-01T09:00:00.000Z',
  },
];

export const SEED_ITEMS: Item[] = [
  {
    id: 'itm_101',
    type: 'FOUND',
    title: 'Black Wireless Earbuds Case',
    description:
      'Found a matte black wireless earbuds charging case near the quiet reading desks on Library Floor 2.',
    categoryId: 'cat_elec',
    categoryName: 'Electronics',
    location: 'UIU Main Campus - Library Floor 2',
    dateOccurred: '2026-12-10',
    images: [
      {
        id: 'img_101',
        url: makeSvgThumb('Earbuds Case', '#0F172A', '#F37021'),
        thumbnailUrl: makeSvgThumb('Earbuds Case', '#0F172A', '#F37021'),
        altText: 'Black wireless earbuds case',
      },
    ],
    verificationPrompt: 'What brand is printed inside the lid and is there a scratch or mark?',
    status: 'APPROVED',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 0,
    createdAt: '2026-12-10T11:30:00.000Z',
    updatedAt: '2026-12-10T14:00:00.000Z',
  },
  {
    id: 'itm_102',
    type: 'FOUND',
    title: 'Casio Scientific Calculator',
    description:
      'Found a silver Casio scientific calculator left behind on the front row desk after an afternoon lecture.',
    categoryId: 'cat_elec',
    categoryName: 'Electronics',
    location: 'Main Building - Room 523',
    dateOccurred: '2026-12-12',
    images: [
      {
        id: 'img_102',
        url: makeSvgThumb('Calculator', '#FFF4EC', '#0F172A'),
        thumbnailUrl: makeSvgThumb('Calculator', '#FFF4EC', '#0F172A'),
        altText: 'Casio scientific calculator',
      },
    ],
    verificationPrompt: 'Describe the sticker or initials written on the back cover.',
    status: 'HANDOVER_PENDING',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 1,
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-14T09:15:00.000Z',
  },
  {
    id: 'itm_103',
    type: 'FOUND',
    title: 'Brown Leather Wallet',
    description:
      'Found a brown bi-fold leather wallet near the seating area outside the UIU Cafeteria.',
    categoryId: 'cat_bags',
    categoryName: 'Bags & Wallets',
    location: 'UIU Cafeteria Courtyard',
    dateOccurred: '2026-12-08',
    images: [
      {
        id: 'img_103',
        url: makeSvgThumb('Leather Wallet', '#7C2D12', '#FEF3C7'),
        thumbnailUrl: makeSvgThumb('Leather Wallet', '#7C2D12', '#FEF3C7'),
        altText: 'Brown leather wallet',
      },
    ],
    verificationPrompt: 'Name at least two cards or items kept inside the wallet.',
    status: 'DISPUTED',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 2,
    createdAt: '2026-12-08T15:20:00.000Z',
    updatedAt: '2026-12-13T16:40:00.000Z',
  },
  {
    id: 'itm_104',
    type: 'FOUND',
    title: 'Student ID Card Holder',
    description:
      'Found a transparent ID card holder on an orange lanyard near the Auditorium entrance.',
    categoryId: 'cat_docs',
    categoryName: 'Documents & IDs',
    location: 'UIU Auditorium Lobby',
    dateOccurred: '2026-12-14',
    images: [
      {
        id: 'img_104',
        url: makeSvgThumb('ID Card Holder', '#1E3A8A', '#DBEAFE'),
        thumbnailUrl: makeSvgThumb('ID Card Holder', '#1E3A8A', '#DBEAFE'),
        altText: 'Transparent ID card holder',
      },
    ],
    verificationPrompt: 'Provide the last 3 digits of the ID number and department name.',
    status: 'APPROVED',
    reporter: { id: 'usr_student_2', fullName: 'Farhana Islam', department: 'BBA' },
    claimsCount: 0,
    createdAt: '2026-12-14T13:10:00.000Z',
    updatedAt: '2026-12-14T15:00:00.000Z',
  },
  {
    id: 'itm_105',
    type: 'FOUND',
    title: 'Blue Foldable Umbrella',
    description:
      'Navy blue foldable umbrella discovered beside the umbrella rack near the Annex Building stairs.',
    categoryId: 'cat_acc',
    categoryName: 'Accessories',
    location: 'Annex Building - Ground Floor',
    dateOccurred: '2026-12-11',
    images: [
      {
        id: 'img_105',
        url: makeSvgThumb('Blue Umbrella', '#0C4A6E', '#E0F2FE'),
        thumbnailUrl: makeSvgThumb('Blue Umbrella', '#0C4A6E', '#E0F2FE'),
        altText: 'Navy blue foldable umbrella',
      },
    ],
    verificationPrompt: 'What material is the handle made of and what brand tag is inside?',
    status: 'CLAIM_IN_PROGRESS',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 1,
    createdAt: '2026-12-11T16:45:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  },
  {
    id: 'itm_106',
    type: 'LOST',
    title: 'Silver USB-C Laptop Charger (65W)',
    description:
      'Left a 65W white/silver USB-C power adapter plugged into the floor socket in Computer Lab 4.',
    categoryId: 'cat_elec',
    categoryName: 'Electronics',
    location: 'Main Building - Lab 412',
    dateOccurred: '2026-12-13',
    images: [
      {
        id: 'img_106',
        url: makeSvgThumb('USB-C Charger', '#334155', '#F8FAFC'),
        thumbnailUrl: makeSvgThumb('USB-C Charger', '#334155', '#F8FAFC'),
        altText: 'USB-C laptop charger reference',
      },
    ],
    status: 'APPROVED',
    reporter: { id: 'usr_student_1', fullName: 'Nisa Rahman', department: 'CSE' },
    claimsCount: 0,
    createdAt: '2026-12-13T17:20:00.000Z',
    updatedAt: '2026-12-14T08:00:00.000Z',
  },
  {
    id: 'itm_107',
    type: 'LOST',
    title: 'Data Structures Textbook',
    description:
      'Hardcover Data Structures and Algorithms textbook with sticky notes on chapters 5 and 6.',
    categoryId: 'cat_books',
    categoryName: 'Books & Stationery',
    location: 'UIU Library - Study Area Floor 3',
    dateOccurred: '2026-12-09',
    images: [],
    status: 'PENDING_APPROVAL',
    reporter: { id: 'usr_student_1', fullName: 'Nisa Rahman', department: 'CSE' },
    claimsCount: 0,
    createdAt: '2026-12-16T09:00:00.000Z',
    updatedAt: '2026-12-16T09:00:00.000Z',
  },
  {
    id: 'itm_108',
    type: 'FOUND',
    title: 'Bunch of Hostel Keys with Green Tag',
    description:
      'Set of three silver keys attached to a green plastic keychain found along the campus walkway.',
    categoryId: 'cat_keys',
    categoryName: 'Keys',
    location: 'Main Gate Walkway',
    dateOccurred: '2026-12-16',
    images: [
      {
        id: 'img_108',
        url: makeSvgThumb('Key Bunch', '#065F46', '#D1FAE5'),
        thumbnailUrl: makeSvgThumb('Key Bunch', '#065F46', '#D1FAE5'),
        altText: 'Set of keys with green tag',
      },
    ],
    verificationPrompt: 'What number or symbol is written on the green keychain?',
    status: 'PENDING_APPROVAL',
    reporter: { id: 'usr_student_2', fullName: 'Farhana Islam', department: 'BBA' },
    claimsCount: 0,
    createdAt: '2026-12-16T14:30:00.000Z',
    updatedAt: '2026-12-16T14:30:00.000Z',
  },
  {
    id: 'itm_109',
    type: 'LOST',
    title: 'Generic Water Bottle',
    description: 'Lost my bottle somewhere.',
    categoryId: 'cat_acc',
    categoryName: 'Accessories',
    location: 'Campus',
    dateOccurred: '2026-12-05',
    images: [],
    status: 'REJECTED',
    rejectionReason:
      'Description and location are too vague. Please provide color, brand, and specific campus zone.',
    reporter: { id: 'usr_student_1', fullName: 'Nisa Rahman', department: 'CSE' },
    claimsCount: 0,
    createdAt: '2026-12-05T12:00:00.000Z',
    updatedAt: '2026-12-06T09:30:00.000Z',
  },
  {
    id: 'itm_110',
    type: 'FOUND',
    title: 'Gold-Rimmed Prescription Glasses',
    description:
      'Found a pair of thin gold-rimmed glasses inside a grey cloth case in Seminar Room 2.',
    categoryId: 'cat_acc',
    categoryName: 'Accessories',
    location: 'Seminar Room 2',
    dateOccurred: '2026-11-22',
    images: [
      {
        id: 'img_110',
        url: makeSvgThumb('Glasses Case', '#475569', '#F1F5F9'),
        thumbnailUrl: makeSvgThumb('Glasses Case', '#475569', '#F1F5F9'),
        altText: 'Glasses inside grey case',
      },
    ],
    verificationPrompt: 'What brand name is stamped inside the cloth case?',
    status: 'RESOLVED',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 1,
    createdAt: '2026-11-22T10:15:00.000Z',
    updatedAt: '2026-11-25T16:00:00.000Z',
  },
  {
    id: 'itm_111',
    type: 'FOUND',
    title: 'Hardcover Physics Lab Manual',
    description:
      'Spiral-bound lab manual left on a bench in the Physics Lab after the morning session.',
    categoryId: 'cat_books',
    categoryName: 'Books & Stationery',
    location: 'Main Building - Physics Lab 304',
    dateOccurred: '2026-11-18',
    images: [
      {
        id: 'img_111',
        url: makeSvgThumb('Lab Manual', '#312E81', '#E0E7FF'),
        thumbnailUrl: makeSvgThumb('Lab Manual', '#312E81', '#E0E7FF'),
        altText: 'Physics lab manual',
      },
    ],
    verificationPrompt: 'What lab section code is written on the top right corner?',
    status: 'APPROVED',
    reporter: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed', department: 'EEE' },
    claimsCount: 0,
    createdAt: '2026-11-18T12:00:00.000Z',
    updatedAt: '2026-11-18T15:00:00.000Z',
  },
  {
    id: 'itm_112',
    type: 'LOST',
    title: 'Black Canvas Tote Bag',
    description:
      'Lost a black canvas tote bag containing a notebook and two pens near the bus bay.',
    categoryId: 'cat_bags',
    categoryName: 'Bags & Wallets',
    location: 'UIU Shuttle Bus Bay',
    dateOccurred: '2026-10-28',
    images: [],
    status: 'RESOLVED',
    reporter: { id: 'usr_student_2', fullName: 'Farhana Islam', department: 'BBA' },
    claimsCount: 1,
    createdAt: '2026-10-28T17:00:00.000Z',
    updatedAt: '2026-10-30T11:30:00.000Z',
  },
];

export const SEED_CLAIMS: Claim[] = [
  {
    id: 'clm_201',
    itemId: 'itm_102',
    itemTitle: 'Casio Scientific Calculator',
    itemType: 'FOUND',
    claimant: {
      id: 'usr_student_1',
      fullName: 'Nisa Rahman',
      universityId: '011221001',
      department: 'CSE',
    },
    verificationAnswer: 'It has a blue robotics club sticker and initials N.R. written inside the cover.',
    identifyingDetails: 'FX-991EX model with a light scratch on the lower right corner of the bezel.',
    proofImages: [],
    status: 'APPROVED',
    reviewerNotes: 'Verified! Please message me to pick it up near the EEE department office.',
    handoverConfirmedByClaimant: false,
    handoverConfirmedByReporter: false,
    createdAt: '2026-12-13T09:00:00.000Z',
    updatedAt: '2026-12-14T09:15:00.000Z',
  },
  {
    id: 'clm_202',
    itemId: 'itm_103',
    itemTitle: 'Brown Leather Wallet',
    itemType: 'FOUND',
    claimant: {
      id: 'usr_student_1',
      fullName: 'Nisa Rahman',
      universityId: '011221001',
      department: 'CSE',
    },
    verificationAnswer: 'Contains a UIU library card and a transit pass.',
    identifyingDetails: 'Dark brown stitching with a zippered coin pocket inside.',
    proofImages: [],
    status: 'DISPUTED',
    handoverConfirmedByClaimant: false,
    handoverConfirmedByReporter: false,
    createdAt: '2026-12-09T10:30:00.000Z',
    updatedAt: '2026-12-13T16:40:00.000Z',
  },
  {
    id: 'clm_203',
    itemId: 'itm_103',
    itemTitle: 'Brown Leather Wallet',
    itemType: 'FOUND',
    claimant: {
      id: 'usr_student_2',
      fullName: 'Farhana Islam',
      universityId: '011222045',
      department: 'BBA',
    },
    verificationAnswer: 'Contains a bank debit card and a folded cafeteria receipt.',
    identifyingDetails: 'Worn corners and embossed logo inside the bill fold.',
    proofImages: [],
    status: 'DISPUTED',
    handoverConfirmedByClaimant: false,
    handoverConfirmedByReporter: false,
    createdAt: '2026-12-10T11:00:00.000Z',
    updatedAt: '2026-12-13T16:40:00.000Z',
  },
  {
    id: 'clm_204',
    itemId: 'itm_105',
    itemTitle: 'Blue Foldable Umbrella',
    itemType: 'FOUND',
    claimant: {
      id: 'usr_student_2',
      fullName: 'Farhana Islam',
      universityId: '011222045',
      department: 'BBA',
    },
    verificationAnswer: 'Wooden curved handle with a small silver button on the strap.',
    identifyingDetails: 'One rib slightly bent near the tip.',
    proofImages: [],
    status: 'SUBMITTED',
    handoverConfirmedByClaimant: false,
    handoverConfirmedByReporter: false,
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  },
  {
    id: 'clm_205',
    itemId: 'itm_110',
    itemTitle: 'Gold-Rimmed Prescription Glasses',
    itemType: 'FOUND',
    claimant: {
      id: 'usr_student_1',
      fullName: 'Nisa Rahman',
      universityId: '011221001',
      department: 'CSE',
    },
    verificationAnswer: 'Case is stamped with VisionCare Optical Dhaka.',
    identifyingDetails: 'Blue light filter tint on thin rectangular lenses.',
    proofImages: [],
    status: 'COMPLETED',
    reviewerNotes: 'Handed over in person at Student Affairs desk.',
    handoverConfirmedByClaimant: true,
    handoverConfirmedByReporter: true,
    createdAt: '2026-11-23T09:00:00.000Z',
    updatedAt: '2026-11-25T16:00:00.000Z',
  },
];

export const SEED_DISPUTES: ClaimDispute[] = [
  {
    id: 'dsp_301',
    itemId: 'itm_103',
    itemTitle: 'Brown Leather Wallet',
    raisedBy: { id: 'usr_staff_1', fullName: 'Tanvir Ahmed' },
    reason: 'Two separate claimants submitted convincing ownership details for the same wallet.',
    competingClaims: [SEED_CLAIMS[1], SEED_CLAIMS[2]],
    status: 'OPEN',
    createdAt: '2026-12-13T16:40:00.000Z',
  },
  {
    id: 'dsp_302',
    itemId: 'itm_112',
    itemTitle: 'Black Canvas Tote Bag',
    raisedBy: { id: 'usr_student_2', fullName: 'Farhana Islam' },
    reason: 'Initial rejection appealed with notebook photo evidence.',
    competingClaims: [],
    status: 'RESOLVED',
    resolution: 'AWARD_CLAIM',
    adminNotes: 'Verified with matching course notebook photo. Handover approved.',
    createdAt: '2026-10-29T10:00:00.000Z',
    resolvedAt: '2026-10-30T09:00:00.000Z',
  },
];

export const SEED_THREADS: StoredChatThread[] = [
  {
    id: 'thr_401',
    itemId: 'itm_102',
    claimId: 'clm_201',
    participantIds: ['usr_student_1', 'usr_staff_1'],
    createdAt: '2026-12-14T09:20:00.000Z',
  },
  {
    id: 'thr_402',
    itemId: 'itm_105',
    claimId: 'clm_204',
    participantIds: ['usr_student_2', 'usr_staff_1'],
    createdAt: '2026-12-15T10:15:00.000Z',
  },
];

export const SEED_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_501',
    threadId: 'thr_401',
    senderId: 'usr_staff_1',
    senderName: 'Tanvir Ahmed',
    body: 'Hi Nisa, I approved your claim for the Casio calculator. Are you free near the library lobby around 2 PM?',
    createdAt: '2026-12-14T09:25:00.000Z',
    readAt: '2026-12-14T09:30:00.000Z',
  },
  {
    id: 'msg_502',
    threadId: 'thr_401',
    senderId: 'usr_student_1',
    senderName: 'Nisa Rahman',
    body: 'Thank you so much! Yes, 2 PM at the Library Lobby works great.',
    createdAt: '2026-12-14T09:32:00.000Z',
    readAt: '2026-12-14T09:40:00.000Z',
  },
  {
    id: 'msg_503',
    threadId: 'thr_401',
    senderId: 'usr_staff_1',
    senderName: 'Tanvir Ahmed',
    body: 'Great, I will wait near the reception desk wearing a navy jacket.',
    createdAt: '2026-12-14T09:45:00.000Z',
  },
  {
    id: 'msg_504',
    threadId: 'thr_402',
    senderId: 'usr_student_2',
    senderName: 'Farhana Islam',
    body: 'Hello, I submitted a claim for the blue umbrella. Let me know if you need another detail!',
    createdAt: '2026-12-15T10:16:00.000Z',
  },
];

export function createInitialMockState(): MockDbState {
  return {
    users: structuredClone(SEED_USERS),
    categories: structuredClone(SEED_CATEGORIES),
    items: structuredClone(SEED_ITEMS),
    claims: structuredClone(SEED_CLAIMS),
    disputes: structuredClone(SEED_DISPUTES),
    threads: structuredClone(SEED_THREADS),
    messages: structuredClone(SEED_MESSAGES),
    uploadedImages: {},
    currentUserId: null,
  };
}

export function buildChatThreadView(
  thread: StoredChatThread,
  state: MockDbState,
  currentUserId: string,
): ChatThread {
  const item = state.items.find((i) => i.id === thread.itemId);
  const claim = thread.claimId
    ? state.claims.find((c) => c.id === thread.claimId)
    : undefined;
  const otherId =
    thread.participantIds.find((id) => id !== currentUserId) ??
    thread.participantIds[0];
  const other = state.users.find((u) => u.id === otherId);

  const threadMessages = state.messages
    .filter((m) => m.threadId === thread.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const last = threadMessages[threadMessages.length - 1];
  const unreadCount = threadMessages.filter(
    (m) => m.senderId !== currentUserId && !m.readAt,
  ).length;

  return {
    id: thread.id,
    itemId: thread.itemId,
    itemTitle: item?.title ?? 'Unknown item',
    claimId: thread.claimId,
    claimStatus: claim?.status,
    otherParticipant: {
      id: other?.id ?? otherId,
      fullName: other?.fullName ?? 'UIU Member',
      department: other?.department,
    },
    lastMessagePreview: last?.body.slice(0, 90),
    lastMessageAt: last?.createdAt ?? thread.createdAt,
    unreadCount,
  };
}
