export type AccountType = 'donor' | 'ngo' | 'admin';

export type VegType = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan';

export type FoodCategory =
  | 'Prepared Meals'
  | 'Bakery'
  | 'Fruits'
  | 'Vegetables'
  | 'Dairy'
  | 'Other';

export type DonationStatus =
  | 'Available'
  | 'Pending'
  | 'Reserved'
  | 'Picked Up'
  | 'Completed'
  | 'Rejected'
  | 'Expired'
  | 'Claimed'
  | 'Collected';

export type ClaimRequestStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Cancelled';

export interface ClaimRequest {
  id: string;
  donationId: string;
  ngoId: string;
  ngoName: string;
  ngoPhone: string;
  ngoEmail: string;
  ngoLocation: string;
  requestedQuantity: number;
  note?: string;
  status: ClaimRequestStatus;
  createdAt: string;
  updatedAt?: string;
}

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
  imageUrls?: string[];
  vegType?: VegType;
  status: DonationStatus;
  createdAt: string;
  distanceKm: number;
  dietaryNotes?: string;
  packagingType?: string;
  claimedById?: string;
  claimedByOrg?: string;
  claimedAt?: string;
  pickedUpAt?: string;
  collectedAt?: string;
  completedAt?: string;
  ngoFeedback?: string;
  donorFeedback?: string;
  targetNgoId?: string;
  targetNgoName?: string;
  pickupOtp?: string;
}

export interface AppNotification {
  id: string;
  recipientId?: string;
  role: AccountType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}
