import type {
  AccountType,
  AppNotification,
  ClaimRequest,
  ClaimRequestStatus,
  DonationStatus,
  FoodCategory,
  FoodDonation,
  UserProfile,
} from '../types';
import type { PartnerNgoLocation } from '../data/mockData';

export interface ProfileRow {
  id: string;
  full_name: string;
  organization_name: string;
  organization_type: string;
  email: string;
  phone: string;
  location: string;
  account_type: AccountType;
  avatar_url: string | null;
  joined_date: string;
}

export interface DonationRow {
  id: string;
  donor_id: string;
  food_name: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  prep_date: string;
  prep_time: string;
  pickup_location: string;
  city_area: string;
  collection_deadline: string;
  image_url: string | null;
  status: DonationStatus;
  distance_km: number | string;
  dietary_notes: string | null;
  packaging_type: string | null;
  claimed_by_id: string | null;
  claimed_at: string | null;
  picked_up_at?: string | null;
  collected_at: string | null;
  completed_at?: string | null;
  donor_feedback?: string | null;
  ngo_feedback?: string | null;
  target_ngo_id?: string | null;
  target_ngo_name?: string | null;
  pickup_otp?: string | null;
  created_at: string;
  donor?: Pick<ProfileRow, 'organization_name' | 'organization_type' | 'phone' | 'email'> | null;
  claimer?: Pick<ProfileRow, 'organization_name'> | null;
}

export interface ClaimRequestRow {
  id: string;
  donation_id: string;
  ngo_id: string;
  requested_quantity: number;
  note: string | null;
  status: ClaimRequestStatus;
  created_at: string;
  updated_at: string | null;
  ngo?: Pick<ProfileRow, 'organization_name' | 'phone' | 'email' | 'location'> | null;
}

export interface NotificationRow {
  id: string;
  recipient_id: string;
  role: AccountType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface PartnerNgoRow {
  id: string;
  name: string;
  organization_type: string;
  distance_km: number | string;
  address: string;
  phone: string;
  capacity_meals: number;
  active_volunteers: number;
  focus_area: string;
}

export function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    organizationName: row.organization_name,
    organizationType: row.organization_type,
    email: row.email,
    phone: row.phone,
    location: row.location,
    accountType: row.account_type,
    avatarUrl: row.avatar_url ?? '',
    joinedDate: row.joined_date.slice(0, 10),
  };
}

export function mapDonationRow(row: DonationRow): FoodDonation {
  return {
    id: row.id,
    donorId: row.donor_id,
    donorName: row.donor?.organization_name ?? 'FoodSetu Donor',
    donorOrgType: row.donor?.organization_type ?? 'Food Establishment',
    donorPhone: row.donor?.phone ?? '',
    donorEmail: row.donor?.email ?? '',
    foodName: row.food_name,
    description: row.description,
    category: row.category,
    quantity: Number(row.quantity),
    unit: row.unit,
    prepDate: row.prep_date,
    prepTime: row.prep_time.slice(0, 5),
    pickupLocation: row.pickup_location,
    cityArea: row.city_area,
    collectionDeadline: row.collection_deadline,
    imageUrl: row.image_url || '/images/food-meals.jpg',
    status: row.status,
    createdAt: row.created_at,
    distanceKm: Number(row.distance_km ?? 2.5),
    dietaryNotes: row.dietary_notes ?? undefined,
    packagingType: row.packaging_type ?? undefined,
    claimedById: row.claimed_by_id ?? undefined,
    claimedByOrg: row.claimer?.organization_name ?? undefined,
    claimedAt: row.claimed_at ?? undefined,
    pickedUpAt: row.picked_up_at ?? undefined,
    collectedAt: row.collected_at ?? undefined,
    completedAt: row.completed_at ?? undefined,
    donorFeedback: row.donor_feedback ?? undefined,
    ngoFeedback: row.ngo_feedback ?? undefined,
    targetNgoId: row.target_ngo_id ?? undefined,
    targetNgoName: row.target_ngo_name ?? undefined,
    pickupOtp: row.pickup_otp ?? undefined,
  };
}

export function mapClaimRequestRow(row: ClaimRequestRow): ClaimRequest {
  return {
    id: row.id,
    donationId: row.donation_id,
    ngoId: row.ngo_id,
    ngoName: row.ngo?.organization_name ?? 'Partner NGO',
    ngoPhone: row.ngo?.phone ?? '',
    ngoEmail: row.ngo?.email ?? '',
    ngoLocation: row.ngo?.location ?? '',
    requestedQuantity: Number(row.requested_quantity),
    note: row.note ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? undefined,
  };
}

export function mapNotificationRow(row: NotificationRow): AppNotification {
  return {
    id: row.id,
    recipientId: row.recipient_id,
    role: row.role,
    title: row.title,
    message: row.message,
    read: Boolean(row.read),
    createdAt: row.created_at,
  };
}

export function mapPartnerNgoRow(row: PartnerNgoRow): PartnerNgoLocation {
  return {
    id: row.id,
    name: row.name,
    organizationType: row.organization_type,
    distanceKm: Number(row.distance_km ?? 0),
    address: row.address,
    phone: row.phone,
    capacityMeals: Number(row.capacity_meals ?? 100),
    activeVolunteers: Number(row.active_volunteers ?? 4),
    focusArea: row.focus_area,
    ratingAvg: 4.8,
    ratingCount: 20,
  };
}
