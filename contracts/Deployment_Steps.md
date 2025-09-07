# Remix Deployment Steps

## 🚀 Step-by-Step Deployment Guide

### 1. Deploy BXC Token

**Contract**: `BXCToken.sol`
**Constructor Parameters**: None (empty)

1. Select `BXCToken` contract in Remix
2. Click "Deploy"
3. Copy the deployed address: `[BXC_TOKEN_ADDRESS]`

### 2. Deploy SIP Manager

**Contract**: `SIPManager.sol`
**Constructor Parameters**:
- `_usdtToken`: `0x55d398326f99059fF775485246999027B3197955` (USDT on BSC mainnet)
- `_bxcToken`: `[BXC_TOKEN_ADDRESS]` (from step 1)

1. Select `SIPManager` contract in Remix
2. Enter constructor parameters
3. Click "Deploy"
4. Copy the deployed address: `[SIP_MANAGER_ADDRESS]`

### 3. Configure BXC Token

**Function**: `addMinter`
**Parameters**:
- `_minter`: `[SIP_MANAGER_ADDRESS]` (from step 2)

1. Go to deployed BXC Token contract
2. Find `addMinter` function
3. Enter SIP Manager address
4. Click "transact"

### 4. Update Frontend Configuration

Update `frontend/.env` file with deployed addresses:

```env
REACT_APP_NETWORK=mainnet
REACT_APP_SIP_MANAGER_ADDRESS=[SIP_MANAGER_ADDRESS]
REACT_APP_BXC_TOKEN_ADDRESS=[BXC_TOKEN_ADDRESS]
```

## 📋 Deployment Checklist

- [ ] BXC Token deployed successfully
- [ ] SIP Manager deployed with correct parameters
- [ ] SIP Manager added as BXC Token minter
- [ ] Frontend updated with contract addresses
- [ ] Basic functionality tested

## 🔧 Testing After Deployment

1. **Create SIP**: Test creating a new SIP
2. **Make Payment**: Test making a payment
3. **Check Balances**: Verify token balances
4. **Test Rewards**: Check reward calculations

## 📞 Contract Addresses Template

```
BXC Token: [YOUR_BXC_TOKEN_ADDRESS]
SIP Manager: [YOUR_SIP_MANAGER_ADDRESS]
USDT Token: 0x55d398326f99059fF775485246999027B3197955
```

## ⚠️ Important Notes

- Deploy on BSC Testnet first for testing
- Have enough BNB for gas fees
- Save contract addresses securely
- Test all functions before mainnet deployment
