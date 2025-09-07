# SIP Platform API Documentation

## Smart Contract Interface

### SIPManager Contract

#### Functions

##### createSIP
Creates a new Systematic Investment Plan.

```solidity
function createSIP(
    uint8 _planType,        // 0 = Daily, 1 = Monthly
    uint8 _tokenType,       // 0 = USDT, 1 = BXC
    uint256 _amountPerInstallment,
    uint256 _durationInDays,
    address _referralAddress
) external returns (uint256 sipId)
```

**Parameters:**
- `_planType`: SIP type (0 for Daily, 1 for Monthly)
- `_tokenType`: Token type (0 for USDT, 1 for BXC)
- `_amountPerInstallment`: Amount to invest per installment
- `_durationInDays`: Duration of the SIP in days
- `_referralAddress`: Referral address (optional)

**Returns:**
- `sipId`: Unique identifier for the created SIP

**Events:**
- `SIPCreated(uint256 indexed sipId, address indexed user, uint8 planType, uint8 tokenType, uint256 amountPerInstallment, uint256 totalInstallments)`

##### makePayment
Makes a payment for an existing SIP.

```solidity
function makePayment(uint256 _sipId) external
```

**Parameters:**
- `_sipId`: ID of the SIP to make payment for

**Events:**
- `SIPPayment(uint256 indexed sipId, address indexed user, uint256 amount, uint256 installmentNumber)`

##### withdrawSIP
Withdraws funds from a completed SIP.

```solidity
function withdrawSIP(uint256 _sipId) external
```

**Parameters:**
- `_sipId`: ID of the SIP to withdraw from

**Events:**
- `SIPWithdrawn(uint256 indexed sipId, address indexed user, uint256 amount, uint256 rewardAmount)`

##### claimRewards
Claims referral rewards.

```solidity
function claimRewards(uint256 _sipId) external
```

**Parameters:**
- `_sipId`: SIP ID (for tracking purposes)

**Events:**
- `RewardClaimed(address indexed user, uint256 amount, uint256 sipId)`

#### View Functions

##### getUserSIPs
Gets all SIP IDs for a user.

```solidity
function getUserSIPs(address _user) external view returns (uint256[])
```

##### getSIPDetails
Gets detailed information about a specific SIP.

```solidity
function getSIPDetails(uint256 _sipId) external view returns (SIPDetails)
```

**Returns SIPDetails struct:**
```solidity
struct SIPDetails {
    address user;
    uint8 planType;
    uint8 tokenType;
    uint256 amountPerInstallment;
    uint256 totalInstallments;
    uint256 installmentsPaid;
    uint256 startDate;
    uint256 lastPaymentDate;
    uint256 endDate;
    uint256 totalInvested;
    uint256 rewardEarned;
    uint256 penaltyAmount;
    uint8 status;
    address referralAddress;
    bool isActive;
}
```

##### getUserStats
Gets user statistics.

```solidity
function getUserStats(address _user) external view returns (
    uint256 totalInvested,
    uint256 totalRewards,
    uint256 activeSIPs,
    uint256 completedSIPs
)
```

##### calculateReward
Calculates the reward for a completed SIP.

```solidity
function calculateReward(uint256 _sipId) external view returns (uint256)
```

##### isPaymentDue
Checks if a payment is due for a SIP.

```solidity
function isPaymentDue(uint256 _sipId) external view returns (bool)
```

##### referralEarnings
Gets referral earnings for a user.

```solidity
function referralEarnings(address _user) external view returns (uint256)
```

### BXCToken Contract

#### Functions

##### mint
Mints new BXC tokens (only minters).

```solidity
function mint(address to, uint256 amount) external
```

##### addMinter
Adds a new minter address (only owner).

```solidity
function addMinter(address _minter) external
```

##### removeMinter
Removes a minter address (only owner).

```solidity
function removeMinter(address _minter) external
```

##### blacklist
Blacklists an address (only owner).

```solidity
function blacklist(address account) external
```

##### unblacklist
Removes address from blacklist (only owner).

```solidity
function unblacklist(address account) external
```

## Frontend Integration

### Web3 Context

The frontend uses a Web3 context for wallet management:

```typescript
interface Web3ContextType {
  account: string | null;
  provider: ethers.providers.Web3Provider | null;
  signer: ethers.Signer | null;
  isConnected: boolean;
  isLoading: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchToBSC: () => Promise<void>;
  getBalance: (tokenAddress?: string) => Promise<string>;
}
```

### Custom Hooks

#### useSIP
Hook for SIP management:

```typescript
const {
  userStats,
  userSIPs,
  sipDetails,
  isLoading,
  loadUserData,
  makePayment,
  withdrawSIP,
  claimRewards,
} = useSIP();
```

#### useTokenBalance
Hook for token balance management:

```typescript
const {
  balances,
  isLoading,
  loadBalances,
} = useTokenBalance();
```

## Error Handling

### Common Errors

1. **Insufficient Balance**
   - Error: "SIPManager: Insufficient balance"
   - Solution: Ensure user has enough tokens

2. **Insufficient Allowance**
   - Error: "SIPManager: Insufficient allowance"
   - Solution: Approve token spending first

3. **Payment Not Due**
   - Error: "SIPManager: Payment not due"
   - Solution: Check payment schedule

4. **SIP Not Active**
   - Error: "SIPManager: SIP not active"
   - Solution: Check SIP status

### Error Codes

- `0x01`: Insufficient balance
- `0x02`: Insufficient allowance
- `0x03`: Payment not due
- `0x04`: SIP not active
- `0x05`: Invalid parameters
- `0x06`: Unauthorized access

## Gas Estimation

### Approximate Gas Costs (BSC)

- Create SIP: ~150,000 gas
- Make Payment: ~80,000 gas
- Withdraw SIP: ~100,000 gas
- Claim Rewards: ~60,000 gas
- Approve Token: ~50,000 gas

### Gas Optimization Tips

1. Batch operations when possible
2. Use appropriate gas limits
3. Monitor gas prices
4. Consider gasless transactions for UX

## Security Considerations

### Access Control
- Only SIP owners can make payments
- Only completed SIPs can be withdrawn
- Only authorized minters can mint BXC tokens

### Reentrancy Protection
- All external calls use ReentrancyGuard
- State changes before external calls
- Proper error handling

### Input Validation
- All inputs are validated
- Range checks for amounts and durations
- Address validation

## Testing

### Unit Tests
```bash
cd contracts
npm test
```

### Integration Tests
Test all contract functions with real transactions on testnet.

### Frontend Tests
```bash
cd frontend
npm test
```

## Monitoring

### Events to Monitor
- SIPCreated
- SIPPayment
- SIPCompleted
- SIPWithdrawn
- RewardClaimed
- ReferralBonus

### Metrics to Track
- Total SIPs created
- Total volume
- Active users
- Rewards distributed
- Gas usage

## Support

For technical support:
- Check contract code
- Review error messages
- Test on testnet first
- Contact development team
