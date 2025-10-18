export interface PrivacySettings {
  redact: boolean;
  privateMode: boolean;
}

export interface DataLifecycle {
  sessionId: string;
  createdAt: string;
  deletesAt: string;
  daysRemaining: number;
}
