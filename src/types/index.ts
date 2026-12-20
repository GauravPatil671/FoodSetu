export type AccountType = 'donor' | 'ngo' | 'admin';

export type FoodCategory =
  | 'Prepared Meals'
  | 'Bakery'
  | 'Fruits'
  | 'Vegetables'
  | 'Dairy'
  | 'Other';

export type DonationStatus = 'Available' | 'Claimed' | 'Collected';

export interface UserProfile {
  id: string;
  fullName: string;
  organizationName: string;
  organizationType: string;
  email: string;
  phone: string;
  location: string;
  accountType: AccountType;
  avatarUrl: string;
  joinedDate: string;
}

export interface FoodDonation {
  id: string;
  donorId: string;
  donorName: string;
  donorOrgType: string;
  donorPhone: string;
  donorEmail: string;
  foodName: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  prepDate: string;
  prepTime: string;
  pickupLocation: string;
  cityArea: string;
  collectionDeadline: string;
  imageUrl: string;
  status: DonationStatus;
  createdAt: string;
  distanceKm: number;
  dietaryNotes?: string;
  packagingType?: string;
  claimedById?: string;
  claimedByOrg?: string;
  claimedAt?: string;
  collectedAt?: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}
