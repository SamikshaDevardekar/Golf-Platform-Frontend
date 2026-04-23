export type AuthResponse = {
  token: string;
};

export type CurrentUser = {
  name: string;
  email: string;
  role: "SUBSCRIBER" | "ADMIN";
};

export type Score = {
  id: number;
  value: number;
  date: string;
};

export type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: "SUBSCRIBER" | "ADMIN";
  active: boolean;
  subscriptionStatus: "ACTIVE" | "INACTIVE" | "CANCELED" | "LAPSED";
};

export type Profile = {
  id: number;
  name: string;
  email: string;
  role: "SUBSCRIBER" | "ADMIN";
  active: boolean;
};

export type Charity = {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  upcomingEvents?: string;
  featured?: boolean;
};

export type DashboardSummary = {
  subscriptionStatus: "ACTIVE" | "INACTIVE" | "CANCELED" | "LAPSED";
  renewalDate?: string;
  charityName?: string;
  charityPercentage?: string;
  drawsEntered: number;
  upcomingDrawDate?: string;
  winningsCount: number;
};

export type Winner = {
  id: number;
  matchCount: number;
  prizeAmount: number;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  payoutStatus: "PENDING" | "PAID";
  proofUrl?: string;
};

export type AdminReport = {
  totalUsers: number;
  totalSubscriptions: number;
  totalWinners: number;
  totalCharities: number;
  totalPrizePool: number;
  pendingVerifications: number;
  charityContributionTotals: number;
  totalDraws: number;
};
