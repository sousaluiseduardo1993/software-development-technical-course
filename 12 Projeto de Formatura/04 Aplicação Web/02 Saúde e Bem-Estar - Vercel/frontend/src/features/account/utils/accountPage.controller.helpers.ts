import type { AccountModel } from "@/types/models";
import type { AccountProfileInput } from "@/types/ui";
import {
  EMPTY_PREFS,
  EMPTY_PROFILE,
  type AccountNotificationPrefsForm,
  type AccountProfileForm,
} from "@/features/account/types/account.constants";

export type AccountPasswordForm = {
  current: string;
  next: string;
  confirm: string;
};

export type AccountActionState = {
  profile: boolean;
  email: boolean;
  phone: boolean;
  password: boolean;
  clearLoginHistory: boolean;
  sessions: boolean;
  closeAllSessions: boolean;
  closeSessionId: string;
  preferences: boolean;
  upgradePlan: boolean;
  cancelPlan: boolean;
  clearInvoiceHistory: boolean;
  invoiceDownloadId: string;
  exportCsv: boolean;
  exportPdf: boolean;
  deleteAccount: boolean;
};

export type AccountSnapshot = {
  profile: AccountProfileForm;
  pendingEmail: string;
  prefs: AccountNotificationPrefsForm;
};

export const EMPTY_ACTION_STATE: Readonly<AccountActionState> = Object.freeze({
  profile: false,
  email: false,
  phone: false,
  password: false,
  clearLoginHistory: false,
  sessions: false,
  closeAllSessions: false,
  closeSessionId: "",
  preferences: false,
  upgradePlan: false,
  cancelPlan: false,
  clearInvoiceHistory: false,
  invoiceDownloadId: "",
  exportCsv: false,
  exportPdf: false,
  deleteAccount: false,
});

export function buildProfilePayload(profile: AccountProfileForm): AccountProfileInput {
  return {
    name: profile.name,
    phone: profile.phone,
    lang: profile.lang,
    timezone: profile.timezone,
  };
}

export function buildAccountSnapshot(account: AccountModel | null | undefined): AccountSnapshot {
  return {
    profile: {
      name: account?.profile?.name || EMPTY_PROFILE.name,
      email: account?.profile?.email || EMPTY_PROFILE.email,
      phone: account?.profile?.phone || EMPTY_PROFILE.phone,
      lang: account?.profile?.lang || EMPTY_PROFILE.lang,
      timezone: account?.profile?.timezone || EMPTY_PROFILE.timezone,
    },
    pendingEmail: account?.security?.pendingEmail || "",
    prefs: {
      channels: {
        ...EMPTY_PREFS.channels,
        ...(account?.notifications?.channels || {}),
      },
      categories: {
        ...EMPTY_PREFS.categories,
        ...(account?.notifications?.categories || {}),
      },
      frequency: account?.notifications?.frequency || EMPTY_PREFS.frequency,
    },
  };
}

export function patchActionState<TKey extends keyof AccountActionState>(
  key: TKey,
  value: AccountActionState[TKey]
): (current: AccountActionState) => AccountActionState {
  return (current: AccountActionState) => ({
    ...current,
    [key]: value,
  });
}

export function isPasswordFormValid(passwordForm: AccountPasswordForm): boolean {
  return Boolean(
    passwordForm.current &&
      passwordForm.next &&
      passwordForm.confirm &&
      passwordForm.next === passwordForm.confirm
  );
}
