import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Address, CreateAddressPayload, UserProfile } from '../types';

const USER_STORAGE_KEY = '@tech_delivery:user_v1';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Cliente Tech',
  email: 'usuario-12@example.com',
};

type UserStorageData = {
  profile: UserProfile;
  addresses: Address[];
};

const DEFAULT_STORAGE_DATA: UserStorageData = {
  profile: DEFAULT_PROFILE,
  addresses: [],
};

type UserContextValue = {
  isLoading: boolean;
  profile: UserProfile;
  addresses: Address[];
  primaryAddress: Address | null;
  saveProfile: (profile: UserProfile) => Promise<void>;
  addAddress: (payload: CreateAddressPayload) => Promise<void>;
  setPrimaryAddress: (addressId: string) => Promise<void>;
  simulateSignOut: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

function sanitizeText(value: string): string {
  return value.trim();
}

function sanitizeZipCode(value: string): string {
  return value.replace(/[^0-9]/g, '').slice(0, 8);
}

function normalizeProfile(profile: UserProfile): UserProfile {
  const name = sanitizeText(profile.name);
  const email = sanitizeText(profile.email).toLowerCase();

  return {
    name: name.length > 0 ? name : DEFAULT_PROFILE.name,
    email: email.length > 0 ? email : DEFAULT_PROFILE.email,
  };
}

function normalizeAddress(address: Address): Address {
  return {
    id: sanitizeText(address.id),
    street: sanitizeText(address.street),
    number: sanitizeText(address.number),
    city: sanitizeText(address.city),
    zipCode: sanitizeZipCode(address.zipCode),
    isPrimary: Boolean(address.isPrimary),
  };
}

function normalizeAddressPayload(payload: CreateAddressPayload): CreateAddressPayload {
  return {
    street: sanitizeText(payload.street),
    number: sanitizeText(payload.number),
    city: sanitizeText(payload.city),
    zipCode: sanitizeZipCode(payload.zipCode),
  };
}

function normalizeAddresses(addresses: Address[]): Address[] {
  const sanitized = addresses
    .map(normalizeAddress)
    .filter((item) => item.id.length > 0 && item.street.length > 0 && item.number.length > 0 && item.city.length > 0);

  const hasPrimary = sanitized.some((item) => item.isPrimary);

  if (!hasPrimary && sanitized.length > 0) {
    return sanitized.map((item, index) => ({
      ...item,
      isPrimary: index === 0,
    }));
  }

  if (hasPrimary) {
    let primaryFound = false;

    return sanitized.map((item) => {
      if (!item.isPrimary) {
        return item;
      }

      if (!primaryFound) {
        primaryFound = true;
        return item;
      }

      return {
        ...item,
        isPrimary: false,
      };
    });
  }

  return sanitized;
}

function normalizeStorageData(rawData: unknown): UserStorageData {
  if (!rawData || typeof rawData !== 'object') {
    return DEFAULT_STORAGE_DATA;
  }

  const data = rawData as Partial<UserStorageData>;
  const profileCandidate = data.profile && typeof data.profile === 'object' ? data.profile : DEFAULT_PROFILE;
  const addressesCandidate = Array.isArray(data.addresses) ? data.addresses : [];

  const profile = normalizeProfile({
    name: typeof (profileCandidate as UserProfile).name === 'string' ? (profileCandidate as UserProfile).name : '',
    email: typeof (profileCandidate as UserProfile).email === 'string' ? (profileCandidate as UserProfile).email : '',
  });

  return {
    profile,
    addresses: normalizeAddresses(addressesCandidate as Address[]),
  };
}

function buildAddress(payload: CreateAddressPayload, isPrimary: boolean): Address {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    street: payload.street,
    number: payload.number,
    city: payload.city,
    zipCode: payload.zipCode,
    isPrimary,
  };
}

type UserProviderProps = {
  children: ReactNode;
};

export function UserProvider({ children }: UserProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [storageData, setStorageData] = useState<UserStorageData>(DEFAULT_STORAGE_DATA);
  const dataRef = useRef<UserStorageData>(DEFAULT_STORAGE_DATA);

  const persist = useCallback(async (nextData: UserStorageData) => {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextData));
    dataRef.current = nextData;
    setStorageData(nextData);
  }, []);

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);

        if (!mounted) {
          return;
        }

        if (!raw) {
          dataRef.current = DEFAULT_STORAGE_DATA;
          setStorageData(DEFAULT_STORAGE_DATA);
          return;
        }

        const parsed = JSON.parse(raw) as unknown;
        const normalized = normalizeStorageData(parsed);
        dataRef.current = normalized;
        setStorageData(normalized);
      } catch {
        if (!mounted) {
          return;
        }

        dataRef.current = DEFAULT_STORAGE_DATA;
        setStorageData(DEFAULT_STORAGE_DATA);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    hydrate();

    return () => {
      mounted = false;
    };
  }, []);

  const saveProfile = useCallback(
    async (profileInput: UserProfile) => {
      const nextData: UserStorageData = {
        ...dataRef.current,
        profile: normalizeProfile(profileInput),
      };

      await persist(nextData);
    },
    [persist],
  );

  const addAddress = useCallback(
    async (payload: CreateAddressPayload) => {
      const normalizedPayload = normalizeAddressPayload(payload);
      const hasPrimary = dataRef.current.addresses.some((item) => item.isPrimary);
      const nextAddress = buildAddress(normalizedPayload, !hasPrimary);

      const nextData: UserStorageData = {
        ...dataRef.current,
        addresses: normalizeAddresses([nextAddress, ...dataRef.current.addresses]),
      };

      await persist(nextData);
    },
    [persist],
  );

  const setPrimaryAddress = useCallback(
    async (addressId: string) => {
      const normalizedId = sanitizeText(addressId);

      if (!normalizedId) {
        return;
      }

      const nextAddresses = dataRef.current.addresses.map((address) => ({
        ...address,
        isPrimary: address.id === normalizedId,
      }));

      const nextData: UserStorageData = {
        ...dataRef.current,
        addresses: normalizeAddresses(nextAddresses),
      };

      await persist(nextData);
    },
    [persist],
  );

  const simulateSignOut = useCallback(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 450);
    });
  }, []);

  const primaryAddress = useMemo(
    () => storageData.addresses.find((address) => address.isPrimary) ?? null,
    [storageData.addresses],
  );

  const value = useMemo(
    () => ({
      isLoading,
      profile: storageData.profile,
      addresses: storageData.addresses,
      primaryAddress,
      saveProfile,
      addAddress,
      setPrimaryAddress,
      simulateSignOut,
    }),
    [
      isLoading,
      storageData.profile,
      storageData.addresses,
      primaryAddress,
      saveProfile,
      addAddress,
      setPrimaryAddress,
      simulateSignOut,
    ],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }

  return context;
}
