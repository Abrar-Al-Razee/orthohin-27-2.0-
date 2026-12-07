export type ViewMode =
  | 'home'
  | 'gallery'
  | 'batchmates'
  | 'hoodie'
  | 'directory'
  | 'notices'
  | 'about'
  | 'timeline'
  | 'register'
  | 'admin';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Delivered';

export type PaymentStatus = 'Due' | 'Paid';

export interface AdminTeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo?: string;
  social?: string;
  sortOrder?: number;
}

export interface Batchmate {
  id: string;
  name: string;
  nickname?: string;
  roll: string;
  group: string;
  social?: string;
  quote?: string;
  photo?: string;
  hobbies?: string;
  bloodGroup?: string;
  dreamGoal?: string;
  favoriteMemory?: string;
  hangoutSpot?: string;
  birthday?: string;
  superpower?: string;
  registeredAt?: string;
  ownerUid?: string;
  updatedAt?: string;
  lastEditedBy?: string;
  lastEditedSummary?: string;
  editCount?: number;
  // Hydrated strictly for authenticated admin or record owner (stored separately in batchmateContacts)
  email?: string;
  phone?: string;
  ownerEmail?: string;
}

export interface BatchmateContact {
  id: string;
  batchmateId: string;
  email?: string;
  phone?: string;
  ownerUid?: string;
  ownerEmail?: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  date?: string;
  isVideo?: boolean;
  videoUrl?: string;
}

export type NoticeCategory = 'General' | 'Urgent' | 'Event';

export interface BatchNotice {
  id: string;
  title: string;
  message: string;
  category: NoticeCategory;
  pinned: boolean;
  active: boolean;
  createdAt: string;
}

export interface HoodieOrder {
  id: string;
  customerName: string;
  roll: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL';
  quantity: number;
  contact: string;
  email?: string;
  notes?: string;
  photo?: string;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  createdAt: string;
  ownerUid?: string;
  ownerEmail?: string;
  updatedAt?: string;
  lastEditedBy?: string;
  lastEditedSummary?: string;
  editCount?: number;
}

export interface HoodieConfig {
  kicker?: string;
  title: string;
  subtitle: string;
  frontImage: string;
  backImage: string;
  frontLabel?: string;
  backLabel?: string;
  specs: string[];
  directOrderOpen: boolean;
}

export interface TimelineMilestone {
  id: string;
  tag: string;
  title: string;
  description: string;
}

export interface KpiItem {
  id: string;
  value: string;
  label: string;
  autoBatchmateCount?: boolean;
}

export interface SectionVisibility {
  notices: boolean;
  about: boolean;
  gallery: boolean;
  directory: boolean;
  timeline: boolean;
  hoodieNav: boolean;
}

export interface SiteConfig {
  brandName?: string;
  brandAccent?: string;
  heroKicker: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroImage?: string;
  announcement: string;
  instagramUrl: string;
  instagramHandle?: string;
  instagramBio?: string;
  devNote: string;
  aboutKicker?: string;
  aboutTitle?: string;
  aboutDescription?: string;
  visionTitle?: string;
  visionText?: string;
  unityTitle?: string;
  unityText?: string;
  leadSectionKicker?: string;
  leadSectionTitle?: string;
  leadSectionSubtitle?: string;
  leadRole?: string;
  leadName?: string;
  footerText?: string;
  registrationOpen?: boolean;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  sections?: SectionVisibility;
  kpis?: KpiItem[];
  timeline?: TimelineMilestone[];
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface PortalState {
  gallery: GalleryItem[];
  profile: string;
  batchmates: Batchmate[];
  orders: HoodieOrder[];
  publicOrders?: HoodieOrder[];
  notices: BatchNotice[];
  hoodieConfig: HoodieConfig;
  siteConfig: SiteConfig;
  adminTeam: AdminTeamMember[];
  activityLog: ActivityLogEntry[];
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}
