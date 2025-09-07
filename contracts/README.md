# SIP Platform Smart Contracts

This directory contains the smart contracts for the Decentralized SIP Platform, ready for deployment on Remix IDE.

## 📁 Contract Structure

```
contracts/
├── contracts/
│   ├── BXCToken.sol          # BXC Token contract
│   └── SIPManager.sol        # Main SIP management contract
├── interfaces/
│   ├── IERC20Extended.sol    # Extended ERC20 interface
│   └── ISIPManager.sol       # SIP Manager interface
└── README.md                 # This file
```

## 🚀 Remix Deployment Guide

### Step 1: Open Remix IDE
1. Go to [https://remix.ethereum.org/](https://remix.ethereum.org/)
2. Create a new workspace or use the default one

### Step 2: Upload Contracts
1. Create a new folder called `contracts`
2. Upload all `.sol` files from this directory to Remix
3. Make sure the folder structure matches the one above

### Step 3: Install Dependencies
1. In Remix, go to the "Solidity Compiler" tab
2. Set compiler version to `0.8.19`
3. Enable optimization with 200 runs
4. The contracts use OpenZeppelin libraries which are automatically imported

### Step 4: Deploy Contracts

#### Deploy BXC Token First
1. Go to "Deploy & Run Transactions" tab
2. Select `BXCToken` contract
3. Click "Deploy"
4. Copy the deployed contract address

#### Deploy SIP Manager
1. Select `SIPManager` contract
2. In the constructor parameters, enter:
   - `_usdtToken`: `0x55d398326f99059fF775485246999027B3197955` (USDT on BSC mainnet)
   - `_bxcToken`: [Your deployed BXC token address]
3. Click "Deploy"
4. Copy the deployed SIP Manager address

### Step 5: Configure BXC Token
1. After deploying SIP Manager, you need to add it as a minter
2. In the BXC Token contract, call `addMinter` function
3. Enter the SIP Manager address as the minter

## 🔧 Contract Addresses

After deployment, you'll need these addresses for the frontend:

- **BXC Token**: [Your deployed BXC token address]
- **SIP Manager**: [Your deployed SIP Manager address]
- **USDT Token**: `0x55d398326f99059fF775485246999027B3197955` (BSC mainnet)

## 📋 Deployment Checklist

- [ ] Deploy BXC Token contract
- [ ] Deploy SIP Manager contract with correct constructor parameters
- [ ] Add SIP Manager as minter for BXC Token
- [ ] Test basic functions (create SIP, make payment)
- [ ] Update frontend with deployed contract addresses
- [ ] Verify contracts on BSCScan (optional)

## 🌐 Network Configuration

### BSC Mainnet
- Chain ID: 56
- RPC URL: https://bsc-dataseed.binance.org/
- Block Explorer: https://bscscan.com/

### BSC Testnet
- Chain ID: 97
- RPC URL: https://data-seed-prebsc-1-s1.binance.org:8545/
- Block Explorer: https://testnet.bscscan.com/

## ⚠️ Important Notes

1. **Deploy Order**: Always deploy BXC Token before SIP Manager
2. **Constructor Parameters**: Make sure to use the correct USDT address for your target network
3. **Minter Setup**: Don't forget to add SIP Manager as minter for BXC Token
4. **Gas Fees**: Have enough BNB in your wallet for deployment and transactions
5. **Testing**: Test on testnet first before mainnet deployment

## 🔍 Contract Functions

### BXCToken.sol
- `mint(address to, uint256 amount)` - Mint new tokens (minter only)
- `addMinter(address _minter)` - Add minter (owner only)
- `removeMinter(address _minter)` - Remove minter (owner only)
- `blacklist(address account)` - Blacklist address (owner only)
- `unblacklist(address account)` - Remove from blacklist (owner only)

### SIPManager.sol
- `createSIP(...)` - Create new SIP
- `makePayment(uint256 _sipId)` - Make SIP payment
- `withdrawSIP(uint256 _sipId)` - Withdraw completed SIP
- `claimRewards(uint256 _sipId)` - Claim referral rewards
- `getUserSIPs(address _user)` - Get user's SIP IDs
- `getSIPDetails(uint256 _sipId)` - Get SIP details
- `getUserStats(address _user)` - Get user statistics

## 🆘 Troubleshooting

### Common Issues
1. **Compilation Errors**: Make sure compiler version is 0.8.19
2. **Deployment Fails**: Check gas limit and BNB balance
3. **Function Calls Fail**: Verify contract addresses and parameters
4. **Import Errors**: OpenZeppelin contracts should auto-import in Remix

### Support
- Check contract code for detailed comments
- Verify constructor parameters
- Test on testnet first
- Check BSCScan for transaction details
