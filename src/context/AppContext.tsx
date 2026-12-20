import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AccountType,
  FoodCategory,
  FoodDonation,
  ToastNotification,
  UserProfile,
} from '../types';
import {
  ADMIN_CREDENTIALS,
  CATEGORY_IMAGES,
  DEMO_ADMIN_USER,
  DEMO_USERS,
  INITIAL_DONATIONS,
} from '../data/mockData';

interface RegisterPayload {
  fullName: string;
  organizationName: string;
  email: string;
  password: string;
  phone: string;
  location: string;
  accountType: AccountType;
}

interface AddDonationPayload {
  foodName: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  prepDate: string;
  prepTime: string;
  pickupLocation: string;
  collectionDeadline: string;
  imageUrl?: string;
}

interface PersistedState {
  currentUser: UserProfile | null;
  donations: FoodDonation[];
  registeredUsers: UserProfile[];
}

interface AppContextValue {
  currentUser: UserProfile | null;
  donations: FoodDonation[];
  registeredUsers: UserProfile[];
  toasts: ToastNotification[];
  isLoading: boolean;
  login: (email: string, password: string, rememberMe: boolean, accountTypeHint?: AccountType) => Promise<{ ok: boolean; user?: UserProfile; error?: string }>;
  demoLogin: (accountType: 'donor' | 'ngo') => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; user?: UserProfile; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addDonation: (payload: AddDonationPayload) => Promise<FoodDonation>;
  claimDonation: (donationId: string) => Promise<{ ok: boolean; message: string }>;
  markCollected: (donationId: string) => Promise<void>;
  cancelDonation: (donationId: string) => Promise<void>;
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'foodsetu_app_state_v1';

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.donations) && parsed.donations.length > 0) {
        return {
          currentUser: parsed.currentUser ?? null,
          donations: parsed.donations,
          registeredUsers:
            Array.isArray(parsed.registeredUsers) && parsed.registeredUsers.length > 0
              ? parsed.registeredUsers
              : [DEMO_USERS.donor, DEMO_USERS.ngo],
        };
      }
    }
  } catch {
    // Ignore malformed localStorage and fall back to defaults
  }
  return {
    currentUser: null,
    donations: INITIAL_DONATIONS,
    registeredUsers: [DEMO_USERS.donor, DEMO_USERS.ngo],
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const simulateDelay = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

  const login = async (
    email: string,
    password: string,
    _rememberMe: boolean,
    accountTypeHint?: AccountType
  ) => {
    setIsLoading(true);
    await simulateDelay(400);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password || password.length < 6) {
      setIsLoading(false);
      return { ok: false, error: 'Please enter a valid email and a password of at least 6 characters.' };
    }

    if (normalizedEmail === ADMIN_CREDENTIALS.email.toLowerCase()) {
      if (password !== ADMIN_CREDENTIALS.password) {
        setIsLoading(false);
        return { ok: false, error: 'Invalid email or password.' };
      }
      setState((prev) => ({ ...prev, currentUser: DEMO_ADMIN_USER }));
      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Admin signed in',
        message: 'Welcome to the FoodSetu Admin Console.',
      });
      return { ok: true, user: DEMO_ADMIN_USER };
    }

    const existing = state.registeredUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (existing) {
      setState((prev) => ({ ...prev, currentUser: existing }));
      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Welcome back',
        message: `Signed in as ${existing.organizationName}.`,
      });
      return { ok: true, user: existing };
    }

    // Create a session user if logging in with custom credentials during demo
    const inferredRole: 'donor' | 'ngo' =
      accountTypeHint === 'ngo' || accountTypeHint === 'donor'
        ? accountTypeHint
        : normalizedEmail.includes('ngo') ||
            normalizedEmail.includes('trust') ||
            normalizedEmail.includes('foundation')
          ? 'ngo'
          : 'donor';

    const baseTemplate = DEMO_USERS[inferredRole];
    const namePart = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    const formattedName = namePart
      .split(' ')
      .filter(Boolean)
      .map((s) => s[0].toUpperCase() + s.slice(1))
      .join(' ');

    const sessionUser: UserProfile = {
      ...baseTemplate,
      id: `user-${Date.now()}`,
      fullName: formattedName || baseTemplate.fullName,
      email: normalizedEmail,
    };

    setState((prev) => ({
      ...prev,
      currentUser: sessionUser,
      registeredUsers: [...prev.registeredUsers, sessionUser],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Signed in successfully',
      message: `Redirecting to your ${inferredRole === 'donor' ? 'Donor' : 'NGO'} dashboard.`,
    });
    return { ok: true, user: sessionUser };
  };

  const demoLogin = async (accountType: 'donor' | 'ngo') => {
    setIsLoading(true);
    await simulateDelay(260);
    const demoUser =
      state.registeredUsers.find((u) => u.id === DEMO_USERS[accountType].id) ??
      DEMO_USERS[accountType];
    setState((prev) => ({ ...prev, currentUser: demoUser }));
    setIsLoading(false);
    addToast({
      type: 'info',
      title: `Demo ${accountType === 'donor' ? 'Donor' : 'NGO'} Mode`,
      message: `Signed in as ${demoUser.organizationName}.`,
    });
    return demoUser;
  };

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    await simulateDelay(420);

    const normalizedEmail = payload.email.trim().toLowerCase();
    const alreadyExists =
      normalizedEmail === ADMIN_CREDENTIALS.email.toLowerCase() ||
      state.registeredUsers.some((u) => u.email.toLowerCase() === normalizedEmail);

    if (alreadyExists) {
      setIsLoading(false);
      return {
        ok: false,
        error: 'An account with this email already exists. Please log in instead.',
      };
    }

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      fullName: payload.fullName.trim(),
      organizationName: payload.organizationName.trim(),
      organizationType:
        payload.accountType === 'donor'
          ? 'Food Establishment'
          : 'Recipient NGO / Trust',
      email: normalizedEmail,
      phone: payload.phone.trim(),
      location: payload.location.trim(),
      accountType: payload.accountType,
      avatarUrl: '',
      joinedDate: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      currentUser: newUser,
      registeredUsers: [...prev.registeredUsers, newUser],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Account created',
      message: `Welcome to FoodSetu, ${newUser.organizationName}!`,
    });
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    addToast({
      type: 'info',
      title: 'Logged out',
      message: 'You have been signed out safely.',
    });
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    setIsLoading(true);
    await simulateDelay(300);
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, ...updates };
      return {
        ...prev,
        currentUser: updatedUser,
        registeredUsers: prev.registeredUsers.map((u) =>
          u.id === updatedUser.id ? updatedUser : u
        ),
        donations: prev.donations.map((d) =>
          d.donorId === updatedUser.id
            ? {
                ...d,
                donorName: updatedUser.organizationName,
                donorPhone: updatedUser.phone,
                donorEmail: updatedUser.email,
              }
            : d
        ),
      };
    });
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Profile updated',
      message: 'Your organization details have been saved.',
    });
  };

  const addDonation = async (payload: AddDonationPayload) => {
    setIsLoading(true);
    await simulateDelay(380);
    const activeDonor = state.currentUser ?? DEMO_USERS.donor;
    const cityArea =
      payload.pickupLocation.split(',').slice(-2, -1)[0]?.trim() ||
      payload.pickupLocation.split(',')[0]?.trim() ||
      'Central Zone';

    const newDonation: FoodDonation = {
      id: `don-${Date.now().toString().slice(-5)}`,
      donorId: activeDonor.id,
      donorName: activeDonor.organizationName,
      donorOrgType: activeDonor.organizationType,
      donorPhone: activeDonor.phone,
      donorEmail: activeDonor.email,
      foodName: payload.foodName.trim(),
      description: payload.description.trim(),
      category: payload.category,
      quantity: payload.quantity,
      unit: payload.unit,
      prepDate: payload.prepDate,
      prepTime: payload.prepTime,
      pickupLocation: payload.pickupLocation.trim(),
      cityArea,
      collectionDeadline: payload.collectionDeadline,
      imageUrl: payload.imageUrl || CATEGORY_IMAGES[payload.category],
      status: 'Available',
      createdAt: new Date().toISOString(),
      distanceKm: Number((1.2 + Math.random() * 4.5).toFixed(1)),
      dietaryNotes: 'Freshly listed surplus',
      packagingType: 'Hygienic food-grade containers',
    };

    setState((prev) => ({
      ...prev,
      donations: [newDonation, ...prev.donations],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Donation published',
      message: `${newDonation.foodName} is now visible to nearby NGOs.`,
    });
    return newDonation;
  };

  const claimDonation = async (donationId: string) => {
    setIsLoading(true);
    await simulateDelay(350);
    const activeNgo = state.currentUser ?? DEMO_USERS.ngo;
    const target = state.donations.find((d) => d.id === donationId);

    if (!target) {
      setIsLoading(false);
      addToast({
        type: 'error',
        title: 'Donation not found',
        message: 'This food listing could not be found.',
      });
      return { ok: false, message: 'Donation not found.' };
    }

    if (target.status !== 'Available') {
      setIsLoading(false);
      addToast({
        type: 'error',
        title: 'Already claimed',
        message: 'This donation has already been claimed by an organization.',
      });
      return { ok: false, message: 'Donation is already claimed.' };
    }

    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Claimed',
              claimedById: activeNgo.id,
              claimedByOrg: activeNgo.organizationName,
              claimedAt: new Date().toISOString(),
            }
          : d
      ),
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Donation claimed!',
      message: `Pickup reserved for ${activeNgo.organizationName}. Please collect before the deadline.`,
    });
    return { ok: true, message: 'Donation claimed successfully.' };
  };

  const markCollected = async (donationId: string) => {
    setIsLoading(true);
    await simulateDelay(300);
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Collected',
              collectedAt: new Date().toISOString(),
            }
          : d
      ),
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Marked as collected',
      message: 'Great job! This surplus food collection is now complete.',
    });
  };

  const cancelDonation = async (donationId: string) => {
    setIsLoading(true);
    await simulateDelay(260);
    setState((prev) => ({
      ...prev,
      donations: prev.donations.filter((d) => d.id !== donationId),
    }));
    setIsLoading(false);
    addToast({
      type: 'info',
      title: 'Listing removed',
      message: 'The donation listing has been removed.',
    });
  };

  const resetDemoData = () => {
    setState((prev) => ({
      ...prev,
      donations: INITIAL_DONATIONS,
    }));
    addToast({
      type: 'info',
      title: 'Sample data restored',
      message: 'Demo food donation listings have been reset.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser: state.currentUser,
        donations: state.donations,
        registeredUsers: state.registeredUsers,
        toasts,
        isLoading,
        login,
        demoLogin,
        register,
        logout,
        updateProfile,
        addDonation,
        claimDonation,
        markCollected,
        cancelDonation,
        addToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
