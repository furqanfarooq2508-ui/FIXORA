export type PageView = 'home' | 'book' | 'track' | 'admin';

export type RepairStatus =
  | 'Booking Received'
  | 'In Progress'
  | 'Waiting for Parts'
  | 'Repair Completed'
  | 'Delivered';

export const REPAIR_STATUSES: RepairStatus[] = [
  'Booking Received',
  'In Progress',
  'Waiting for Parts',
  'Repair Completed',
  'Delivered',
];

export type GalleryCategory =
  | 'Screen Repair'
  | 'Battery Repair'
  | 'Charging Port'
  | 'Back Glass'
  | 'Camera Repair'
  | 'Other Repairs';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Screen Repair',
  'Battery Repair',
  'Charging Port',
  'Back Glass',
  'Camera Repair',
  'Other Repairs',
];

export interface RepairServiceItem {
  id: string;
  name: string;
  description: string;
  startingPrice: number;
  iconKey: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: Date | null;
}

export interface ModelPriceItem {
  id: string;
  brand: string;
  model: string;
  serviceName: string;
  startingPrice: number;
  updatedAt?: Date | null;
}

export interface BookingRecord {
  repairId: string;
  lookupKey: string;
  customerName: string;
  phoneNumber: string;
  city: string;
  brand: string;
  model: string;
  serviceName: string;
  problemDescription: string;
  preferredDate: string;
  status: RepairStatus;
  internalNotes?: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface TrackingLookupRecord {
  repairId: string;
  brand: string;
  model: string;
  serviceName: string;
  status: RepairStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Date | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  deviceModel: string;
  description?: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  createdAt?: Date | null;
}

export interface SpecialOffer {
  id: string;
  title: string;
  description: string;
  highlightText?: string;
  active: boolean;
  updatedAt?: Date | null;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  founderName: string;
  location: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  email: string;
  aboutText: string;
  updatedAt?: Date | null;
}
