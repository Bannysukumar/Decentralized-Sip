export interface SIPDetails {
  user: string;
  planType: SIPType;
  tokenType: TokenType;
  amountPerInstallment: string;
  totalInstallments: number;
  installmentsPaid: number;
  startDate: string;
  lastPaymentDate: string;
  endDate: string;
  totalInvested: string;
  rewardEarned: string;
  penaltyAmount: string;
  status: SIPStatus;
  referralAddress: string;
  isActive: boolean;
}

export enum SIPType {
  Daily = 0,
  Monthly = 1,
}

export enum TokenType {
  USDT = 0,
  BXC = 1,
}

export enum SIPStatus {
  Active = 0,
  Completed = 1,
  Cancelled = 2,
  Paused = 3,
}

export interface UserStats {
  totalInvested: string;
  totalRewards: string;
  activeSIPs: number;
  completedSIPs: number;
}

export interface TokenInfo {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  balance: string;
}

export interface SIPFormData {
  planType: SIPType;
  tokenType: TokenType;
  amountPerInstallment: string;
  durationInDays: number;
  referralAddress: string;
}

export interface ContractAddresses {
  sipManager: string;
  bxcToken: string;
  usdtToken: string;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  blockExplorer: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}
