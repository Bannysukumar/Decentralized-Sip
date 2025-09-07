import { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { getBXCTokenContract, getERC20Contract, formatTokenAmount, getContractAddresses } from '../utils/contracts';

export const useTokenBalance = () => {
  const { account, provider } = useWeb3();
  const [balances, setBalances] = useState({
    bnb: '0',
    usdt: '0',
    bxc: '0',
  });
  const [isLoading, setIsLoading] = useState(false);

  const loadBalances = async () => {
    if (!account || !provider) return;

    try {
      setIsLoading(true);
      const { usdtToken, bxcToken } = getContractAddresses();

      // Load BNB balance
      const bnbBalance = await provider.getBalance(account);

      // Load USDT balance
      const usdtContract = getERC20Contract(provider, usdtToken);
      const usdtBalance = await usdtContract.balanceOf(account);
      const usdtDecimals = await usdtContract.decimals();

      // Load BXC balance
      const bxcContract = getBXCTokenContract(provider, bxcToken);
      const bxcBalance = await bxcContract.balanceOf(account);

      setBalances({
        bnb: formatTokenAmount(bnbBalance.toString()),
        usdt: formatTokenAmount(usdtBalance.toString(), usdtDecimals),
        bxc: formatTokenAmount(bxcBalance.toString()),
      });

    } catch (error) {
      console.error('Error loading token balances:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBalances();
  }, [account, provider]);

  return {
    balances,
    isLoading,
    loadBalances,
  };
};
