export type AccountProfileInput = {
  name?: string;
  phone?: string;
  lang?: string;
  timezone?: string;
};

export type AccountPasswordInput = {
  current?: string;
  next?: string;
};

export type AccountNotificationPrefsInput = {
  channels?: {
    push?: boolean;
    email?: boolean;
    sms?: boolean;
  };
  categories?: {
    habits?: boolean;
    meals?: boolean;
    workouts?: boolean;
    agenda?: boolean;
    billing?: boolean;
    product?: boolean;
  };
  frequency?: string;
};
