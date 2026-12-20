import type {
  AccountType,
  DonationStatus,
  FoodCategory,
  FoodDonation,
  UserProfile,
} from '../types';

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
  collected_at: string | null;
  created_at: string;
  donor?: Pick<ProfileRow, 'organization_name' | 'organization_type' | 'phone' | 'email'> | null;
  claimer?: Pick<ProfileRow, 'organization_name'> | null;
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
    collectedAt: row.collected_at ?? undefined,
  };
}
