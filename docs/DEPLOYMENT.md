# SIP Platform Deployment Guide

This guide will help you deploy the Decentralized SIP Platform to BSC (Binance Smart Chain) using Remix IDE.

## Prerequisites

- MetaMask wallet with BNB for gas fees
- Access to [Remix IDE](https://remix.ethereum.org/)
- USDT and BXC tokens for testing

## 1. Smart Contract Deployment (Remix)

### Step 1: Open Remix IDE

1. Go to [https://remix.ethereum.org/](https://remix.ethereum.org/)
2. Create a new workspace or use the default one

### Step 2: Upload Contracts

1. Create a new folder called `contracts`
2. Upload all `.sol` files from the `contracts/` directory
3. Ensure proper folder structure:
   ```
   contracts/
   ├── contracts/
   │   ├── BXCToken.sol
   │   └── SIPManager.sol
   └── interfaces/
       ├── IERC20Extended.sol
       └── ISIPManager.sol
   ```

### Step 3: Configure Compiler

1. Go to "Solidity Compiler" tab
2. Set compiler version to `0.8.19`
3. Enable optimization with 200 runs
4. OpenZeppelin libraries will auto-import

### Step 4: Deploy BXC Token

1. Go to "Deploy & Run Transactions" tab
2. Select `BXCToken` contract
3. Click "Deploy"
4. Copy the deployed contract address

### Step 5: Deploy SIP Manager

1. Select `SIPManager` contract
2. Enter constructor parameters:
   - `_usdtToken`: `0x55d398326f99059fF775485246999027B3197955` (USDT on BSC mainnet)
   - `_bxcToken`: [Your deployed BXC token address]
3. Click "Deploy"
4. Copy the deployed SIP Manager address

### Step 6: Configure BXC Token

1. In the deployed BXC Token contract, call `addMinter` function
2. Enter the SIP Manager address as the minter
3. This allows SIP Manager to mint BXC tokens for rewards

## 2. Frontend Deployment

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Configure Environment

1. Copy `env.example` to `.env`
2. Update contract addresses:

```env
REACT_APP_NETWORK=mainnet
REACT_APP_SIP_MANAGER_ADDRESS=your_deployed_sip_manager_address
REACT_APP_BXC_TOKEN_ADDRESS=your_deployed_bxc_token_address
```

### Step 3: Build and Deploy

```bash
npm run build
```

Deploy the `build` folder to your hosting service (Vercel, Netlify, etc.).

## 3. Network Configuration

### BSC Mainnet
- Chain ID: 56
- RPC URL: https://bsc-dataseed.binance.org/
- Block Explorer: https://bscscan.com/

### BSC Testnet
- Chain ID: 97
- RPC URL: https://data-seed-prebsc-1-s1.binance.org:8545/
- Block Explorer: https://testnet.bscscan.com/

## 4. Token Configuration

### USDT Addresses
- Mainnet: `0x55d398326f99059fF775485246999027B3197955`
- Testnet: `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd`

### BXC Token
- Deploy the BXC token contract first
- Update the SIP Manager with the BXC token address

## 5. Testing

### Unit Tests
```bash
cd contracts
npm test
```

### Integration Testing
1. Deploy to testnet
2. Test all SIP functions
3. Verify rewards and penalties
4. Test referral system

## 6. Security Considerations

- Never commit private keys to version control
- Use environment variables for sensitive data
- Test thoroughly on testnet before mainnet deployment
- Consider multi-signature wallets for contract ownership
- Regular security audits recommended

## 7. Monitoring

- Monitor contract events on BSCScan
- Set up alerts for critical functions
- Track gas usage and optimize if needed
- Monitor user activity and volume

## 8. Maintenance

- Regular contract upgrades (if needed)
- Monitor for any security issues
- Update frontend dependencies regularly
- Backup important data

## Troubleshooting

### Common Issues

1. **Gas Estimation Failed**
   - Increase gas limit
   - Check network congestion

2. **Contract Verification Failed**
   - Ensure constructor arguments are correct
   - Check compiler version matches

3. **Frontend Connection Issues**
   - Verify contract addresses
   - Check network configuration
   - Ensure MetaMask is on correct network

### Support

For issues and questions:
- Check the documentation
- Review contract code
- Test on testnet first
- Contact development team

## Cost Estimation

### Deployment Costs (BSC)
- BXC Token: ~0.01 BNB
- SIP Manager: ~0.02 BNB
- Verification: Free
- **Total: ~0.03 BNB (~$10)**

### Operational Costs
- Gas per SIP creation: ~0.001 BNB
- Gas per payment: ~0.0005 BNB
- Gas per withdrawal: ~0.001 BNB

## Next Steps

1. Deploy to testnet and test thoroughly
2. Get community feedback
3. Conduct security audit
4. Deploy to mainnet
5. Launch marketing campaign
6. Monitor and optimize
