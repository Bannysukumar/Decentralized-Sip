import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { getSIPManagerContract, formatTokenAmount } from '../utils/contracts';
import { toast } from 'react-toastify';

const Rewards: React.FC = () => {
  const { account, provider, signer } = useWeb3();
  const [referralEarnings, setReferralEarnings] = useState('0');
  const [isLoading, setIsLoading] = useState(true);
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    if (account && provider) {
      loadRewardsData();
    }
  }, [account, provider]);

  const loadRewardsData = async () => {
    try {
      setIsLoading(true);
      const sipManager = getSIPManagerContract(provider!);
      
      // Get referral earnings
      const earnings = await sipManager.referralEarnings(account!);
      setReferralEarnings(earnings.toString());
      
    } catch (error) {
      console.error('Error loading rewards data:', error);
      toast.error('Failed to load rewards data');
    } finally {
      setIsLoading(false);
    }
  };

  const claimRewards = async () => {
    try {
      setIsClaiming(true);
      const sipManager = getSIPManagerContract(signer!);
      
      const tx = await sipManager.claimRewards(0); // Use 0 as placeholder
      await tx.wait();
      
      toast.success('Rewards claimed successfully!');
      await loadRewardsData(); // Reload data
    } catch (error: any) {
      console.error('Error claiming rewards:', error);
      toast.error('Failed to claim rewards');
    } finally {
      setIsClaiming(false);
    }
  };

  const rewardFeatures = [
    {
      icon: '🎯',
      title: 'Consistency Rewards',
      description: 'Earn 1% bonus for completing all SIP payments without missing any installments.',
      amount: '1%',
    },
    {
      icon: '👥',
      title: 'Referral Bonus',
      description: 'Get 1% bonus when someone uses your referral address to create a SIP.',
      amount: '1%',
    },
    {
      icon: '⭐',
      title: 'Loyalty Rewards',
      description: 'Additional rewards for long-term SIP holders and active participants.',
      amount: '0.5%',
    },
    {
      icon: '🚀',
      title: 'Early Adopter Bonus',
      description: 'Special rewards for early users of the platform.',
      amount: '2%',
    },
  ];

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
          <h1 className="text-3xl font-bold text-gray-900">Rewards & Referrals</h1>
          <p className="text-gray-600 mt-2">
            Earn rewards for consistent investments and referring new users
          </p>
        </div>
        <button
          onClick={loadRewardsData}
          className="btn-secondary mt-4 md:mt-0"
        >
          Refresh
        </button>
      </div>

      {/* Referral Earnings Card */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Referral Earnings</h2>
            <p className="text-gray-600">Earn BXC tokens for referring new users</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-primary-600">
              {formatTokenAmount(referralEarnings)} BXC
            </p>
            <p className="text-sm text-gray-600">Available to claim</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={claimRewards}
            disabled={isClaiming || parseFloat(formatTokenAmount(referralEarnings)) === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isClaiming ? 'Claiming...' : 'Claim Rewards'}
          </button>
          
          <div className="flex-1 bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Your Referral Link:</p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={`${window.location.origin}?ref=${account}`}
                readOnly
                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}?ref=${account}`);
                  toast.success('Referral link copied!');
                }}
                className="btn-secondary text-sm"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rewards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {rewardFeatures.map((feature, index) => (
          <div key={index} className="stat-card">
            <div className="text-3xl mb-3">{feature.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-600 mb-3">{feature.description}</p>
            <div className="text-2xl font-bold text-primary-600">{feature.amount}</div>
          </div>
        ))}
      </div>

      {/* How Referrals Work */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">How Referrals Work</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">1</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Share Your Link</h3>
            <p className="text-gray-600">
              Share your referral link with friends and family who are interested in SIP investments.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">2</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">They Create SIP</h3>
            <p className="text-gray-600">
              When someone uses your link to create their first SIP, you automatically earn a 1% bonus.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-600">3</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Earn Rewards</h3>
            <p className="text-gray-600">
              Your referral bonus is credited in BXC tokens and can be claimed anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Rewards History */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Rewards History</h2>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Rewards History Yet</h3>
          <p className="text-gray-600">
            Your rewards and referral earnings will appear here once you start earning them.
          </p>
        </div>
      </div>

      {/* Tips for Maximizing Rewards */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Tips for Maximizing Rewards</h2>
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Make Consistent Payments</h3>
              <p className="text-sm text-gray-600">Never miss a SIP payment to earn the full 1% consistency bonus.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Share Your Referral Link</h3>
              <p className="text-sm text-gray-600">Share your referral link on social media and with friends to earn referral bonuses.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Long-term Investments</h3>
              <p className="text-sm text-gray-600">Consider longer SIP durations to maximize your overall returns and rewards.</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Claim Rewards Regularly</h3>
              <p className="text-sm text-gray-600">Claim your referral rewards regularly to compound your earnings.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;
