export type UserRole = 'customer' | 'tenant' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  businessId?: string;
  status?: 'active' | 'suspended';
  createdAt: string;
  isDemo?: boolean;
}

export interface Department {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
}

export interface ProductItem {
  id: string;
  businessId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  departmentId: string;
  departmentName: string;
  description: string;
  logo: string;
  logoInitials: string;
  brandColor: string;
  coverBanner: string;
  galleryImages: string[];
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  state: string;
  socials: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    website?: string;
  };
  rentalPlanId: string;
  rentalPlanName: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended' | 'expired';
  isVerified: boolean;
  isFeatured: boolean;
  products: ProductItem[];
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  isDemoData?: boolean;
}

export interface RentalPlan {
  id: string;
  name: 'Basic Business Listing' | 'Full Storefront';
  audienceLabel: string;
  priceNGN: number | null;
  durationDays: number | null;
  description: string;
  features: string[];
  maxProducts: number | null; // null = unlimited
  maxGalleryImages: number;
}

export interface Subscription {
  id: string;
  businessId: string;
  businessName: string;
  planId: string;
  planName: string;
  amountNGN: number;
  status: 'active' | 'pending' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  reference: string;
}

export interface PaymentRecord {
  id: string;
  businessId: string;
  businessName: string;
  amountNGN: number;
  status: 'success' | 'pending' | 'failed';
  gateway: 'Paystack' | 'Bank Transfer';
  reference: string;
  date: string;
}

export interface TenantActivity {
  id: string;
  businessId: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface AdminSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  supportAddress: string;
  paystackPublicKey: string;
  maintenanceMode: boolean;
  autoApproveBasic: boolean;
  showDemoBanner: boolean;
}

export type AppView =
  | 'home'
  | 'explore'
  | 'departments'
  | 'rent-space'
  | 'about'
  | 'storefront'
  | 'tenant-dashboard'
  | 'admin-dashboard'
  | 'privacy'
  | 'terms';
