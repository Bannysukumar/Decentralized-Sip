import { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { getSIPManagerContract, formatTokenAmount } from '../utils/contracts';
import { SIPDetails, UserStats } from '../types';

export const useSIP = () => {
  const { account, provider, signer } = useWeb3();
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [userSIPs, setUserSIPs] = useState<number[]>([]);
  const [sipDetails, setSipDetails] = useState<SIPDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadUserData = async () => {
    if (!account || !provider) return;

    try {
      setIsLoading(true);
      const sipManager = getSIPManagerContract(provider);

      // Load user stats
      const stats = await sipManager.getUserStats(account);
      setUserStats({
        totalInvested: formatTokenAmount(stats.totalInvested.toString()),
        totalRewards: formatTokenAmount(stats.totalRewards.toString()),
        activeSIPs: stats.activeSIPs.toNumber(),
        completedSIPs: stats.completedSIPs.toNumber(),
      });

      // Load user SIPs
      const sipIds = await sipManager.getUserSIPs(account);
      setUserSIPs(sipIds.map((id: any) => id.toNumber()));

      // Load SIP details
      const details = await Promise.all(
        sipIds.map(async (id: any) => {
          const detail = await sipManager.getSIPDetails(id);
          return {
            user: detail.user,
            planType: detail.planType,
            tokenType: detail.tokenType,
            amountPerInstallment: detail.amountPerInstallment.toString(),
            totalInstallments: detail.totalInstallments.toNumber(),
            installmentsPaid: detail.installmentsPaid.toNumber(),
            startDate: detail.startDate.toString(),
            lastPaymentDate: detail.lastPaymentDate.toString(),
            endDate: detail.endDate.toString(),
            totalInvested: detail.totalInvested.toString(),
            rewardEarned: detail.rewardEarned.toString(),
            penaltyAmount: detail.penaltyAmount.toString(),
            status: detail.status,
            referralAddress: detail.referralAddress,
            isActive: detail.isActive,
          };
        })
      );
      setSipDetails(details);

    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const makePayment = async (sipId: number) => {
    if (!signer) throw new Error('No signer available');

    const sipManager = getSIPManagerContract(signer);
    const tx = await sipManager.makePayment(sipId);
    await tx.wait();
    await loadUserData(); // Reload data
  };

  const withdrawSIP = async (sipId: number) => {
    if (!signer) throw new Error('No signer available');

    const sipManager = getSIPManagerContract(signer);
    const tx = await sipManager.withdrawSIP(sipId);
    await tx.wait();
    await loadUserData(); // Reload data
  };

  const claimRewards = async (sipId: number) => {
    if (!signer) throw new Error('No signer available');

    const sipManager = getSIPManagerContract(signer);
    const tx = await sipManager.claimRewards(sipId);
    await tx.wait();
    await loadUserData(); // Reload data
  };

  useEffect(() => {
    loadUserData();
  }, [account, provider]);

  return {
    userStats,
    userSIPs,
    sipDetails,
    isLoading,
    loadUserData,
    makePayment,
    withdrawSIP,
    claimRewards,
  };
};
