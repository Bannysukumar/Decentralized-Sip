import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { getSIPManagerContract, getBXCTokenContract, getERC20Contract, formatTokenAmount, parseTokenAmount, getContractAddresses } from '../utils/contracts';
import { ethers } from 'ethers';
import { SIPFormData, SIPType, TokenType } from '../types';
import { toast } from 'react-toastify';

const CreateSIP: React.FC = () => {
  const { account, provider, signer } = useWeb3();
  const [formData, setFormData] = useState<SIPFormData>({
    planType: SIPType.Daily,
    tokenType: TokenType.USDT,
    amountPerInstallment: '',
    durationInDays: 30,
    referralAddress: '',
  });
  const [tokenBalances, setTokenBalances] = useState<{ usdt: string; bxc: string }>({
    usdt: '0',
    bxc: '0',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    if (account && provider) {
      loadTokenBalances();
    }
  }, [account, provider, formData.tokenType]);

  const loadTokenBalances = async () => {
    try {
      const { usdtToken, bxcToken } = getContractAddresses();
      
      // Load USDT balance
      const usdtContract = getERC20Contract(provider!, usdtToken);
      const usdtBalance = await usdtContract.balanceOf(account!);
      const usdtDecimals = await usdtContract.decimals();
      
      // Load BXC balance
      const bxcContract = getBXCTokenContract(provider!, bxcToken);
      const bxcBalance = await bxcContract.balanceOf(account!);
      
      setTokenBalances({
        usdt: formatTokenAmount(usdtBalance.toString(), usdtDecimals),
        bxc: formatTokenAmount(bxcBalance.toString()),
      });
    } catch (error) {
      console.error('Error loading token balances:', error);
    }
  };

  const handleInputChange = (field: keyof SIPFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const calculateTotalInvestment = () => {
    const amount = parseFloat(formData.amountPerInstallment) || 0;
    const totalInstallments = formData.planType === SIPType.Daily 
      ? formData.durationInDays 
      : Math.floor(formData.durationInDays / 30);
    return amount * totalInstallments;
  };

  const calculateReward = () => {
    const totalInvestment = calculateTotalInvestment();
    return totalInvestment * 0.01; // 1% reward
  };

  const checkAllowance = async (): Promise<boolean> => {
    try {
      const { usdtToken, bxcToken } = getContractAddresses();
      const tokenAddress = formData.tokenType === TokenType.USDT ? usdtToken : bxcToken;
      const amount = parseTokenAmount(formData.amountPerInstallment, formData.tokenType === TokenType.USDT ? 18 : 18);
      
      const tokenContract = formData.tokenType === TokenType.USDT 
        ? getERC20Contract(provider!, tokenAddress)
        : getBXCTokenContract(provider!, tokenAddress);
      
      const allowance = await tokenContract.allowance(account!, getContractAddresses().sipManager);
      return allowance.gte(amount);
    } catch (error) {
      console.error('Error checking allowance:', error);
      return false;
    }
  };

  const approveToken = async () => {
    try {
      setIsApproving(true);
      const { usdtToken, bxcToken } = getContractAddresses();
      const tokenAddress = formData.tokenType === TokenType.USDT ? usdtToken : bxcToken;
      const amount = parseTokenAmount(formData.amountPerInstallment, formData.tokenType === TokenType.USDT ? 18 : 18);
      
      const tokenContract = formData.tokenType === TokenType.USDT 
        ? getERC20Contract(signer!, tokenAddress)
        : getBXCTokenContract(signer!, tokenAddress);
      
      const tx = await tokenContract.approve(getContractAddresses().sipManager, amount);
      await tx.wait();
      
      toast.success('Token approved successfully!');
    } catch (error: any) {
      console.error('Error approving token:', error);
      toast.error('Failed to approve token');
    } finally {
      setIsApproving(false);
    }
  };

  const createSIP = async () => {
    try {
      setIsLoading(true);
      
      // Check if user has sufficient balance
      const currentBalance = formData.tokenType === TokenType.USDT ? tokenBalances.usdt : tokenBalances.bxc;
      if (parseFloat(currentBalance) < parseFloat(formData.amountPerInstallment)) {
        toast.error('Insufficient token balance');
        return;
      }

      // Check allowance
      const hasAllowance = await checkAllowance();
      if (!hasAllowance) {
        toast.error('Please approve the token first');
        return;
      }

      // Create SIP
      const sipManager = getSIPManagerContract(signer!);
      const amount = parseTokenAmount(formData.amountPerInstallment, formData.tokenType === TokenType.USDT ? 18 : 18);
      
      const tx = await sipManager.createSIP(
        formData.planType,
        formData.tokenType,
        amount,
        formData.durationInDays,
        formData.referralAddress || ethers.constants.AddressZero
      );
      
      await tx.wait();
      
      toast.success('SIP created successfully!');
      
      // Reset form
      setFormData({
        planType: SIPType.Daily,
        tokenType: TokenType.USDT,
        amountPerInstallment: '',
        durationInDays: 30,
        referralAddress: '',
      });
      
    } catch (error: any) {
      console.error('Error creating SIP:', error);
      toast.error('Failed to create SIP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createSIP();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New SIP</h1>
        <p className="text-gray-600">
          Start your systematic investment plan and build your crypto portfolio
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Plan Type */}
          <div>
            <label className="label">Plan Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleInputChange('planType', SIPType.Daily)}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  formData.planType === SIPType.Daily
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-2xl mb-2">📅</div>
                <div className="font-medium">Daily SIP</div>
                <div className="text-sm text-gray-600">Invest every day</div>
              </button>
              
              <button
                type="button"
                onClick={() => handleInputChange('planType', SIPType.Monthly)}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  formData.planType === SIPType.Monthly
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-2xl mb-2">📊</div>
                <div className="font-medium">Monthly SIP</div>
                <div className="text-sm text-gray-600">Invest every month</div>
              </button>
            </div>
          </div>

          {/* Token Type */}
          <div>
            <label className="label">Token Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleInputChange('tokenType', TokenType.USDT)}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  formData.tokenType === TokenType.USDT
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-white text-xs font-bold">USDT</span>
                </div>
                <div className="font-medium">USDT</div>
                <div className="text-sm text-gray-600">Stable investment</div>
                <div className="text-xs text-gray-500 mt-1">
                  Balance: {tokenBalances.usdt}
                </div>
              </button>
              
              <button
                type="button"
                onClick={() => handleInputChange('tokenType', TokenType.BXC)}
                className={`p-4 border rounded-lg text-center transition-colors ${
                  formData.tokenType === TokenType.BXC
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-white text-xs font-bold">BXC</span>
                </div>
                <div className="font-medium">BXC</div>
                <div className="text-sm text-gray-600">Native token</div>
                <div className="text-xs text-gray-500 mt-1">
                  Balance: {tokenBalances.bxc}
                </div>
              </button>
            </div>
          </div>

          {/* Amount Per Installment */}
          <div>
            <label className="label">Amount Per Installment</label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amountPerInstallment}
                onChange={(e) => handleInputChange('amountPerInstallment', e.target.value)}
                className="input-field pr-20"
                placeholder="Enter amount"
                required
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {formData.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
              </div>
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="label">Duration</label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                min="1"
                max="3650"
                value={formData.durationInDays}
                onChange={(e) => handleInputChange('durationInDays', parseInt(e.target.value) || 30)}
                className="input-field"
                required
              />
              <select
                value={formData.durationInDays}
                onChange={(e) => handleInputChange('durationInDays', parseInt(e.target.value))}
                className="input-field"
              >
                <option value={30}>30 days (1 month)</option>
                <option value={90}>90 days (3 months)</option>
                <option value={180}>180 days (6 months)</option>
                <option value={365}>365 days (1 year)</option>
                <option value={730}>730 days (2 years)</option>
                <option value={1095}>1095 days (3 years)</option>
              </select>
            </div>
          </div>

          {/* Referral Address */}
          <div>
            <label className="label">Referral Address (Optional)</label>
            <input
              type="text"
              value={formData.referralAddress}
              onChange={(e) => handleInputChange('referralAddress', e.target.value)}
              className="input-field"
              placeholder="Enter referral wallet address"
            />
            <p className="text-sm text-gray-600 mt-1">
              Get 1% bonus for referring users
            </p>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-3">Investment Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Plan Type:</span>
                <span className="font-medium">
                  {formData.planType === SIPType.Daily ? 'Daily' : 'Monthly'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Token:</span>
                <span className="font-medium">
                  {formData.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount per installment:</span>
                <span className="font-medium">
                  {formData.amountPerInstallment} {formData.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total installments:</span>
                <span className="font-medium">
                  {formData.planType === SIPType.Daily 
                    ? formData.durationInDays 
                    : Math.floor(formData.durationInDays / 30)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total investment:</span>
                <span className="font-medium">
                  {calculateTotalInvestment().toFixed(2)} {formData.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Expected reward:</span>
                <span className="font-medium text-green-600">
                  {calculateReward().toFixed(2)} {formData.tokenType === TokenType.USDT ? 'USDT' : 'BXC'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={approveToken}
              disabled={isApproving || !formData.amountPerInstallment}
              className="btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isApproving ? 'Approving...' : 'Approve Token'}
            </button>
            
            <button
              type="submit"
              disabled={isLoading || !formData.amountPerInstallment}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating SIP...' : 'Create SIP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSIP;
