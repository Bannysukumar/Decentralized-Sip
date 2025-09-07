# Decentralized SIP Platform

A comprehensive decentralized application (DApp) for Systematic Investment Plans (SIP) using USDT and BXC tokens on BNB Chain.

## 🚀 Features

### Core Features
- **Dual Token Support**: Invest in USDT (stable) or BXC (native token)
- **Flexible SIP Plans**: Daily and Monthly investment options
- **Smart Contract Security**: Built with OpenZeppelin standards
- **Rewards System**: Earn 1% bonus for consistent investments
- **Referral Program**: Get 1% bonus for referring users
- **Real-time Tracking**: Monitor your SIP progress and rewards
- **Secure Withdrawals**: Withdraw funds after plan completion

### Advanced Features
- **Penalty System**: 2% penalty for missed payments
- **Consistency Rewards**: Additional 0.5% bonus for perfect attendance
- **Referral Tracking**: Automatic referral bonus distribution
- **Multi-token Support**: Easy addition of new tokens
- **Gas Optimization**: Efficient smart contract design
- **Mobile Responsive**: Works on all devices

## 🏗️ Architecture

### Smart Contracts
- **SIPManager**: Main contract managing all SIP operations
- **BXCToken**: ERC-20 token with minting and blacklist capabilities
- **Interfaces**: Standardized interfaces for token interactions

### Frontend
- **React 18**: Modern React with TypeScript
- **Tailwind CSS**: Utility-first CSS framework
- **Ethers.js**: Ethereum library for Web3 interactions
- **MetaMask Integration**: Seamless wallet connection

### Security
- **OpenZeppelin**: Industry-standard security libraries
- **ReentrancyGuard**: Protection against reentrancy attacks
- **Access Control**: Role-based permissions
- **Input Validation**: Comprehensive parameter validation

## 📊 Tokenomics

### BXC Token
- **Total Supply**: 1,000,000,000 BXC
- **Initial Supply**: 100,000,000 BXC
- **Decimals**: 18
- **Features**: Mintable, Burnable, Pausable, Blacklist

### Rewards Structure
- **Base Reward**: 1% of total investment
- **Consistency Bonus**: 0.5% for perfect attendance
- **Referral Bonus**: 1% for each referral
- **Penalty**: 2% for missed payments

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MetaMask wallet
- BNB for gas fees
- USDT and BXC tokens

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sip-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   # Copy environment files
   cp contracts/env.example contracts/.env
   cp frontend/env.example frontend/.env
   
   # Update with your configuration
   ```

4. **Deploy contracts**
   ```bash
   cd contracts
   npm run deploy -- --network bscTestnet
   ```

5. **Start frontend**
   ```bash
   cd frontend
   npm start
   ```

## 📁 Project Structure

```
├── contracts/              # Smart contracts
│   ├── contracts/          # Contract implementations
│   ├── interfaces/         # Contract interfaces
│   ├── scripts/           # Deployment scripts
│   └── test/              # Contract tests
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── utils/         # Utility functions
│   │   └── types/         # TypeScript types
│   └── public/            # Static assets
└── docs/                  # Documentation
```

## 🔧 Configuration

### Network Configuration
- **BSC Mainnet**: Chain ID 56
- **BSC Testnet**: Chain ID 97
- **RPC URLs**: Configured for both networks

### Token Addresses
- **USDT Mainnet**: `0x55d398326f99059fF775485246999027B3197955`
- **USDT Testnet**: `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd`

## 🧪 Testing

### Smart Contract Tests
```bash
cd contracts
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Integration Testing
1. Deploy to testnet
2. Test all SIP functions
3. Verify rewards and penalties
4. Test referral system

## 📈 Usage

### Creating a SIP
1. Connect your MetaMask wallet
2. Switch to BSC network
3. Navigate to "Create SIP"
4. Select plan type (Daily/Monthly)
5. Choose token (USDT/BXC)
6. Set amount and duration
7. Approve token spending
8. Create SIP

### Making Payments
1. Go to "My SIPs"
2. Find your active SIP
3. Click "Make Payment"
4. Confirm transaction

### Withdrawing Funds
1. Complete your SIP
2. Go to "My SIPs"
3. Click "Withdraw"
4. Receive funds + rewards

## 🔒 Security

### Smart Contract Security
- OpenZeppelin security standards
- Reentrancy protection
- Access control mechanisms
- Input validation
- Emergency pause functionality

### Frontend Security
- Secure wallet integration
- Input sanitization
- Error handling
- HTTPS enforcement

## 📊 Monitoring

### Key Metrics
- Total SIPs created
- Total volume invested
- Active users
- Rewards distributed
- Gas usage

### Events to Monitor
- SIPCreated
- SIPPayment
- SIPCompleted
- SIPWithdrawn
- RewardClaimed

## 🚀 Deployment

### Smart Contracts
```bash
cd contracts
npm run deploy -- --network bsc
```

### Frontend
```bash
cd frontend
npm run build
# Deploy build folder to hosting service
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- **Documentation**: Check the docs folder
- **Issues**: Create GitHub issues
- **Community**: Join our Discord
- **Email**: support@sipplatform.com

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Basic SIP functionality
- ✅ USDT and BXC support
- ✅ Rewards system
- ✅ Referral program

### Phase 2 (Next)
- 🔄 Additional token support
- 🔄 Advanced analytics
- 🔄 Mobile app
- 🔄 API integration

### Phase 3 (Future)
- 📋 Cross-chain support
- 📋 DeFi integrations
- 📋 Governance token
- 📋 Advanced features

## 📞 Contact

- **Website**: https://sipplatform.com
- **Twitter**: @SIPPlatform
- **Discord**: https://discord.gg/sipplatform
- **Email**: hello@sipplatform.com

---

Built with ❤️ for the decentralized finance community.
