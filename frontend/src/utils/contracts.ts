import { ethers } from 'ethers';
import { ContractAddresses } from '../types';

// Contract ABIs (simplified for frontend)
export const SIP_MANAGER_ABI = [
  'function createSIP(uint8 _planType, uint8 _tokenType, uint256 _amountPerInstallment, uint256 _durationInDays, address _referralAddress) external returns (uint256)',
  'function makePayment(uint256 _sipId) external',
  'function withdrawSIP(uint256 _sipId) external',
  'function claimRewards(uint256 _sipId) external',
  'function getUserSIPs(address _user) external view returns (uint256[])',
  'function getSIPDetails(uint256 _sipId) external view returns (tuple(address user, uint8 planType, uint8 tokenType, uint256 amountPerInstallment, uint256 totalInstallments, uint256 installmentsPaid, uint256 startDate, uint256 lastPaymentDate, uint256 endDate, uint256 totalInvested, uint256 rewardEarned, uint256 penaltyAmount, uint8 status, address referralAddress, bool isActive))',
  'function calculateReward(uint256 _sipId) external view returns (uint256)',
  'function getTotalSIPs() external view returns (uint256)',
  'function getUserStats(address _user) external view returns (uint256 totalInvested, uint256 totalRewards, uint256 activeSIPs, uint256 completedSIPs)',
  'function referralEarnings(address _user) external view returns (uint256)',
  'function isPaymentDue(uint256 _sipId) external view returns (bool)',
  'event SIPCreated(uint256 indexed sipId, address indexed user, uint8 planType, uint8 tokenType, uint256 amountPerInstallment, uint256 totalInstallments)',
  'event SIPPayment(uint256 indexed sipId, address indexed user, uint256 amount, uint256 installmentNumber)',
  'event SIPCompleted(uint256 indexed sipId, address indexed user, uint256 totalInvested, uint256 rewardEarned)',
  'event SIPWithdrawn(uint256 indexed sipId, address indexed user, uint256 amount, uint256 rewardAmount)',
  'event RewardClaimed(address indexed user, uint256 amount, uint256 sipId)',
];

export const BXC_TOKEN_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function mint(address to, uint256 amount) external',
  'function addMinter(address _minter) external',
  'function removeMinter(address _minter) external',
  'function minters(address _minter) view returns (bool)',
  'function blacklisted(address _account) view returns (bool)',
  'function pause() external',
  'function unpause() external',
  'function paused() view returns (bool)',
];

export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
];

// Contract addresses (update these after deployment)
export const CONTRACT_ADDRESSES: ContractAddresses = {
  sipManager: process.env.REACT_APP_SIP_MANAGER_ADDRESS || '',
  bxcToken: process.env.REACT_APP_BXC_TOKEN_ADDRESS || '',
  usdtToken: '0x55d398326f99059fF775485246999027B3197955', // USDT on BSC mainnet
};

// For testnet
export const TESTNET_CONTRACT_ADDRESSES: ContractAddresses = {
  sipManager: process.env.REACT_APP_SIP_MANAGER_ADDRESS_TESTNET || '',
  bxcToken: process.env.REACT_APP_BXC_TOKEN_ADDRESS_TESTNET || '',
  usdtToken: '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd', // USDT on BSC testnet
};

export const getContractAddresses = (): ContractAddresses => {
  const isTestnet = process.env.REACT_APP_NETWORK === 'testnet';
  return isTestnet ? TESTNET_CONTRACT_ADDRESSES : CONTRACT_ADDRESSES;
};

export const getSIPManagerContract = (
  provider: ethers.providers.Provider | ethers.Signer,
  address?: string
): ethers.Contract => {
  const addresses = getContractAddresses();
  return new ethers.Contract(
    address || addresses.sipManager,
    SIP_MANAGER_ABI,
    provider
  );
};

export const getBXCTokenContract = (
  provider: ethers.providers.Provider | ethers.Signer,
  address?: string
): ethers.Contract => {
  const addresses = getContractAddresses();
  return new ethers.Contract(
    address || addresses.bxcToken,
    BXC_TOKEN_ABI,
    provider
  );
};

export const getERC20Contract = (
  provider: ethers.providers.Provider | ethers.Signer,
  address: string
): ethers.Contract => {
  return new ethers.Contract(address, ERC20_ABI, provider);
};

export const formatTokenAmount = (amount: string, decimals: number = 18): string => {
  try {
    return ethers.utils.formatUnits(amount, decimals);
  } catch (error) {
    console.error('Error formatting token amount:', error);
    return '0';
  }
};

export const parseTokenAmount = (amount: string, decimals: number = 18): string => {
  try {
    return ethers.utils.parseUnits(amount, decimals).toString();
  } catch (error) {
    console.error('Error parsing token amount:', error);
    return '0';
  }
};

export const formatAddress = (address: string): string => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatDate = (timestamp: string): string => {
  try {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
};

export const calculateProgress = (paid: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((paid / total) * 100);
};

export const calculateDaysRemaining = (endDate: string): number => {
  try {
    const end = new Date(parseInt(endDate) * 1000);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  } catch (error) {
    console.error('Error calculating days remaining:', error);
    return 0;
  }
};
