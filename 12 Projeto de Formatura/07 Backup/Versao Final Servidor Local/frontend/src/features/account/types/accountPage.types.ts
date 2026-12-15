import type { FormEvent, ReactElement } from "react";
import type { Identifier } from "@/types/global";
import type { AccountModel } from "@/types/models";
import type {
  AccountSection,
  AccountProfileForm,
  AccountNotificationPrefsForm,
  NotificationCategoryKey,
  NotificationChannelKey,
  NotificationField,
} from "@/features/account/types/account.constants";
import type { AccountPasswordForm } from "@/features/account/utils/accountPage.controller.helpers";

export type SubmitLikeEvent = Pick<FormEvent, "preventDefault">;

export type ProfileChangeHandler = <TField extends keyof AccountProfileForm>(
  field: TField,
  value: AccountProfileForm[TField]
) => void;

export type PasswordChangeHandler = <TField extends keyof AccountPasswordForm>(
  field: TField,
  value: AccountPasswordForm[TField]
) => void;

export type AccountSectionBaseProps = {
  section: AccountSection;
};

export type ProfileSectionProps = AccountSectionBaseProps & {
  profile: AccountProfileForm;
  profileStatus: string;
  saving: boolean;
  onProfileChange: ProfileChangeHandler;
};

export type ContactAccessSectionProps = AccountSectionBaseProps & {
  profile: AccountProfileForm;
  pendingEmail: string;
  emailStatus: string;
  busyEmail: boolean;
  busyPhone: boolean;
  onPendingEmailChange: (value: string) => void;
  onProfilePhoneChange: (value: string) => void;
  onSendEmailChange: (event?: SubmitLikeEvent | null) => void | Promise<void>;
  onStartPhoneChange: (event?: SubmitLikeEvent | null) => void | Promise<void>;
};

export type SecuritySectionProps = AccountSectionBaseProps & {
  account: AccountModel | null;
  passwordForm: AccountPasswordForm;
  changingPassword: boolean;
  clearingLoginHistory: boolean;
  onPasswordFormChange: PasswordChangeHandler;
  onChangePassword: () => void | Promise<void>;
  onClearLoginHistory: () => void;
};

export type SessionsSectionProps = AccountSectionBaseProps & {
  sessions: AccountModel["security"]["sessions"];
  refreshingSessions: boolean;
  closingAllSessions: boolean;
  closingSessionId: string;
  onCloseSession: (id: Identifier) => void | Promise<void>;
  onRefreshSessions: () => void | Promise<void>;
  onCloseAllSessions: () => void;
};

export type NotificationPrefsSectionProps = AccountSectionBaseProps & {
  channelFields: ReadonlyArray<NotificationField<NotificationChannelKey>>;
  categoryFields: ReadonlyArray<NotificationField<NotificationCategoryKey>>;
  prefs: AccountNotificationPrefsForm;
  prefStatus: string;
  savingPrefs: boolean;
  onToggleChannel: (key: NotificationChannelKey, checked: boolean) => void;
  onToggleCategory: (key: NotificationCategoryKey, checked: boolean) => void;
  onFrequencyChange: (frequency: string) => void;
  onSavePrefs: () => void | Promise<void>;
};

export type PlanBillingSectionProps = AccountSectionBaseProps & {
  account: AccountModel | null;
  planStatus: string;
  upgradingPlan: boolean;
  cancellingPlan: boolean;
  clearingInvoiceHistory: boolean;
  downloadingInvoiceId: string;
  onUpgradePlan: () => void | Promise<void>;
  onCancelPlan: () => void;
  onClearInvoiceHistory: () => void;
  onDownloadInvoice: (id: Identifier) => void | Promise<void>;
  onUpdatePayment: () => void;
  onRemovePayment: () => void;
};

export type PrivacyDataSectionProps = AccountSectionBaseProps & {
  deletePwd: string;
  exportingCsv: boolean;
  exportingPdf: boolean;
  deletingAccount: boolean;
  onDeletePwdChange: (value: string) => void;
  onExportCsv: () => void | Promise<void>;
  onExportPdf: () => void | Promise<void>;
  onDeleteAccount: () => void;
};

export type AccountSectionComponent<TProps> = (props: TProps) => ReactElement;
