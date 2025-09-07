import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { getSIPManagerContract, formatTokenAmount, formatDate, calculateProgress, calculateDaysRemaining } from '../utils/contracts';
import { SIPDetails, SIPType, TokenType, SIPStatus } from '../types';
import { toast } from 'react-toastify';

const MySIPs: React.FC = () => {
  const { account, provider, signer } = useWeb3();
  const [sipDetails, setSipDetails] = useState<SIPDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingSIP, setProcessingSIP] = useState<number | null>(null);

  useEffect(() => {
    if (account && provider) {
      loadUserSIPs();
    }
  }, [account, provider]);

  const loadUserSIPs = async () => {
    try {
      setIsLoading(true);
      const sipManager = getSIPManagerContract(provider!);
      
      // Get user SIP IDs
      const sipIds = await sipManager.getUserSIPs(account!);
      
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
      console.error('Error loading user SIPs:', error);
      toast.error('Failed to load SIPs');
    } finally {
      setIsLoading(false);
    }
  };

  const makePayment = async (sipId: number) => {
    try {
      setProcessingSIP(sipId);
      const sipManager = getSIPManagerContract(signer!);
      
      const tx = await sipManager.makePayment(sipId);
      await tx.wait();
      
      toast.success('Payment made successfully!');
      await loadUserSIPs(); // Reload data
    } catch (error: any) {
      console.error('Error making payment:', error);
      toast.error('Failed to make payment');
    } finally {
      setProcessingSIP(null);
    }
  };

  const withdrawSIP = async (sipId: number) => {
    try {
      setProcessingSIP(sipId);
      const sipManager = getSIPManagerContract(signer!);
      
      const tx = await sipManager.withdrawSIP(sipId);
      await tx.wait();
      
      toast.success('SIP withdrawn successfully!');
      await loadUserSIPs(); // Reload data
    } catch (error: any) {
      console.error('Error withdrawing SIP:', error);
      toast.error('Failed to withdraw SIP');
    } finally {
      setProcessingSIP(null);
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case SIPStatus.Active: return 'bg-green-100 text-green-800';
      case SIPStatus.Completed: return 'bg-blue-100 text-blue-800';
      case SIPStatus.Cancelled: return 'bg-red-100 text-red-800';
      case SIPStatus.Paused: return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case SIPStatus.Active: return 'Active';
      case SIPStatus.Completed: return 'Completed';
      case SIPStatus.Cancelled: return 'Cancelled';
      case SIPStatus.Paused: return 'Paused';
      default: return 'Unknown';
    }
  };

  const getTokenSymbol = (tokenType: number) => {
    return tokenType === TokenType.USDT ? 'USDT' : 'BXC';
  };

  const getPlanTypeText = (planType: number) => {
    return planType === SIPType.Daily ? 'Daily' : 'Monthly';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My SIPs</h1>
          <p className="text-gray-600 mt-2">
            Manage your systematic investment plans
          </p>
        </div>
        <button
          onClick={loadUserSIPs}
          className="btn-secondary"
        >
          Refresh
        </button>
      </div>

      {sipDetails.length === 0 ? (
        <div className="card text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No SIPs Found</h3>
          <p className="text-gray-600 mb-4">You haven't created any SIPs yet</p>
          <a href="/create-sip" className="btn-primary">
            Create Your First SIP
          </a>
        </div>
      ) : (
        <div className="grid gap-6">
          {sipDetails.map((sip, index) => (
            <div key={index} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {getTokenSymbol(sip.tokenType)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {getPlanTypeText(sip.planType)} SIP
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatTokenAmount(sip.amountPerInstallment)} {getTokenSymbol(sip.tokenType)} per installment
                    </p>
                  </div>
                </div>
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(sip.status)}`}>
                  {getStatusText(sip.status)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Progress</p>
                  <p className="text-lg font-semibold">
                    {sip.installmentsPaid}/{sip.totalInstallments}
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${calculateProgress(sip.installmentsPaid, sip.totalInstallments)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Total Invested</p>
                  <p className="text-lg font-semibold">
                    {formatTokenAmount(sip.totalInvested)} {getTokenSymbol(sip.tokenType)}
                  </p>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Rewards Earned</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatTokenAmount(sip.rewardEarned)} {getTokenSymbol(sip.tokenType)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Start Date</p>
                  <p className="font-medium">{formatDate(sip.startDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600">End Date</p>
                  <p className="font-medium">{formatDate(sip.endDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Last Payment</p>
                  <p className="font-medium">{formatDate(sip.lastPaymentDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Days Remaining</p>
                  <p className="font-medium">{calculateDaysRemaining(sip.endDate)} days</p>
                </div>
              </div>

              {sip.penaltyAmount !== '0' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-red-800">
                    <span className="font-medium">Penalty Applied:</span> {formatTokenAmount(sip.penaltyAmount)} {getTokenSymbol(sip.tokenType)}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {sip.status === SIPStatus.Active && sip.installmentsPaid < sip.totalInstallments && (
                  <button
                    onClick={() => makePayment(index)}
                    disabled={processingSIP === index}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingSIP === index ? 'Processing...' : 'Make Payment'}
                  </button>
                )}
                
                {sip.status === SIPStatus.Completed && (
                  <button
                    onClick={() => withdrawSIP(index)}
                    disabled={processingSIP === index}
                    className="btn-success disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingSIP === index ? 'Processing...' : 'Withdraw'}
                  </button>
                )}
                
                <button
                  onClick={() => {/* View details */}}
                  className="btn-secondary"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySIPs;
