import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { getSIPManagerContract, getBXCTokenContract, getERC20Contract, formatTokenAmount, formatAddress, getContractAddresses } from '../utils/contracts';
import { SIPDetails, UserStats, TokenType } from '../types';
import { toast } from 'react-toastify';

const Dashboard: React.FC = () => {
  const { account, provider, signer } = useWeb3();
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [, setUserSIPs] = useState<number[]>([]);
  const [sipDetails, setSipDetails] = useState<SIPDetails[]>([]);
  const [tokenBalances, setTokenBalances] = useState<{ usdt: string; bxc: string; bnb: string }>({
    usdt: '0',
    bxc: '0',
    bnb: '0',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (account && provider && signer) {
      loadDashboardData();
    }
  }, [account, provider, signer]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load user stats
      const sipManager = getSIPManagerContract(signer!);
      const stats = await sipManager.getUserStats(account!);
      setUserStats({
        totalInvested: formatTokenAmount(stats.totalInvested.toString()),
        totalRewards: formatTokenAmount(stats.totalRewards.toString()),
        activeSIPs: stats.activeSIPs.toNumber(),
        completedSIPs: stats.completedSIPs.toNumber(),
      });

      // Load user SIPs
      const sipIds = await sipManager.getUserSIPs(account!);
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

      // Load token balances
      await loadTokenBalances();

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTokenBalances = async () => {
    try {
      const { usdtToken, bxcToken } = getContractAddresses();
      
      // Load BNB balance
      const bnbBalance = await provider!.getBalance(account!);
      
      // Load USDT balance
      const usdtContract = getERC20Contract(provider!, usdtToken);
      const usdtBalance = await usdtContract.balanceOf(account!);
      const usdtDecimals = await usdtContract.decimals();
      
      // Load BXC balance
      const bxcContract = getBXCTokenContract(provider!, bxcToken);
      const bxcBalance = await bxcContract.balanceOf(account!);
      
      setTokenBalances({
        bnb: formatTokenAmount(bnbBalance.toString()),
        usdt: formatTokenAmount(usdtBalance.toString(), usdtDecimals),
        bxc: formatTokenAmount(bxcBalance.toString()),
      });
    } catch (error) {
      console.error('Error loading token balances:', error);
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'bg-green-100 text-green-800';
      case 1: return 'bg-blue-100 text-blue-800';
      case 2: return 'bg-red-100 text-red-800';
      case 3: return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 0: return 'Active';
      case 1: return 'Completed';
      case 2: return 'Cancelled';
      case 3: return 'Paused';
      default: return 'Unknown';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {formatAddress(account || '')}
          </p>
        </div>
        <Link
          to="/create-sip"
          className="btn-primary mt-4 md:mt-0"
        >
          Create New SIP
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Invested</p>
              <p className="text-2xl font-bold text-gray-900">
                ${userStats?.totalInvested || '0'}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Rewards</p>
              <p className="text-2xl font-bold text-gray-900">
                ${userStats?.totalRewards || '0'}
              </p>
            </div>
            <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active SIPs</p>
              <p className="text-2xl font-bold text-gray-900">
                {userStats?.activeSIPs || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed SIPs</p>
              <p className="text-2xl font-bold text-gray-900">
                {userStats?.completedSIPs || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Token Balances */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Token Balances</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">BNB</span>
              </div>
              <span className="font-medium">BNB</span>
            </div>
            <span className="font-semibold">{tokenBalances.bnb}</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">USDT</span>
              </div>
              <span className="font-medium">USDT</span>
            </div>
            <span className="font-semibold">{tokenBalances.usdt}</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">BXC</span>
              </div>
              <span className="font-medium">BXC</span>
            </div>
            <span className="font-semibold">{tokenBalances.bxc}</span>
          </div>
        </div>
      </div>

      {/* Recent SIPs */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent SIPs</h2>
          <Link to="/my-sips" className="text-primary-600 hover:text-primary-700 font-medium">
            View All
          </Link>
        </div>
        
        {sipDetails.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No SIPs Yet</h3>
            <p className="text-gray-600 mb-4">Start your first SIP to begin building your crypto portfolio</p>
            <Link to="/create-sip" className="btn-primary">
              Create Your First SIP
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sipDetails.slice(0, 5).map((sip, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {sip.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {sip.planType === 0 ? 'Daily' : 'Monthly'} SIP
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatTokenAmount(sip.amountPerInstallment)} per installment
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(sip.status)}`}>
                    {getStatusText(sip.status)}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    {sip.installmentsPaid}/{sip.totalInstallments} installments
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
