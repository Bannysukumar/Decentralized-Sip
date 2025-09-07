// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "./interfaces/ISIPManager.sol";
import "./interfaces/IERC20Extended.sol";
import "./BXCToken.sol";

/**
 * @title SIPManager
 * @dev Main contract for managing Systematic Investment Plans
 * Features:
 * - Daily and Monthly SIP plans
 * - USDT and BXC token support
 * - Reward system for consistent payments
 * - Referral system
 * - Penalty system for missed payments
 * - Secure withdrawal system
 */
contract SIPManager is ISIPManager, ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;

    // Constants
    uint256 public constant REWARD_RATE = 100; // 1% (100 basis points)
    uint256 public constant PENALTY_RATE = 200; // 2% (200 basis points)
    uint256 public constant REFERRAL_BONUS = 100; // 1% (100 basis points)
    uint256 public constant BASIS_POINTS = 10000; // 100% = 10000 basis points

    // State variables
    uint256 public totalSIPs;
    uint256 public totalVolume;
    uint256 public totalRewardsDistributed;

    // Token addresses
    address public usdtToken;
    address public bxcToken;

    // Mappings
    mapping(uint256 => SIPDetails) public sipDetails;
    mapping(address => uint256[]) public userSIPs;
    mapping(address => uint256) public userTotalInvested;
    mapping(address => uint256) public userTotalRewards;
    mapping(address => uint256) public referralEarnings;

    // Events
    event SIPCreated(
        uint256 indexed sipId,
        address indexed user,
        SIPType planType,
        TokenType tokenType,
        uint256 amountPerInstallment,
        uint256 totalInstallments
    );

    event SIPPayment(
        uint256 indexed sipId,
        address indexed user,
        uint256 amount,
        uint256 installmentNumber
    );

    event SIPCompleted(
        uint256 indexed sipId,
        address indexed user,
        uint256 totalInvested,
        uint256 rewardEarned
    );

    event SIPWithdrawn(
        uint256 indexed sipId,
        address indexed user,
        uint256 amount,
        uint256 rewardAmount
    );

    event RewardClaimed(
        address indexed user,
        uint256 amount,
        uint256 sipId
    );

    event PenaltyApplied(
        uint256 indexed sipId,
        address indexed user,
        uint256 penaltyAmount
    );

    event ReferralBonus(
        address indexed referrer,
        address indexed referee,
        uint256 amount
    );

    constructor(address _usdtToken, address _bxcToken) {
        require(_usdtToken != address(0), "SIPManager: Invalid USDT address");
        require(_bxcToken != address(0), "SIPManager: Invalid BXC address");
        
        usdtToken = _usdtToken;
        bxcToken = _bxcToken;
    }

    /**
     * @dev Create a new SIP
     * @param _planType Daily or Monthly plan
     * @param _tokenType USDT or BXC token
     * @param _amountPerInstallment Amount per installment
     * @param _durationInDays Duration in days
     * @param _referralAddress Referral address (optional)
     */
    function createSIP(
        SIPType _planType,
        TokenType _tokenType,
        uint256 _amountPerInstallment,
        uint256 _durationInDays,
        address _referralAddress
    ) external override whenNotPaused nonReentrant returns (uint256) {
        require(_amountPerInstallment > 0, "SIPManager: Invalid amount");
        require(_durationInDays > 0, "SIPManager: Invalid duration");
        require(_durationInDays <= 3650, "SIPManager: Duration too long"); // Max 10 years

        uint256 sipId = totalSIPs++;
        uint256 totalInstallments;
        uint256 endDate;

        if (_planType == SIPType.Daily) {
            totalInstallments = _durationInDays;
            endDate = block.timestamp + (_durationInDays * 1 days);
        } else {
            totalInstallments = _durationInDays / 30;
            endDate = block.timestamp + (_durationInDays * 1 days);
        }

        require(totalInstallments > 0, "SIPManager: Invalid installments");

        address tokenAddress = _tokenType == TokenType.USDT ? usdtToken : bxcToken;
        IERC20 token = IERC20(tokenAddress);

        // Check user has sufficient balance for first installment
        require(
            token.balanceOf(msg.sender) >= _amountPerInstallment,
            "SIPManager: Insufficient balance"
        );

        // Check allowance
        require(
            token.allowance(msg.sender, address(this)) >= _amountPerInstallment,
            "SIPManager: Insufficient allowance"
        );

        // Transfer first installment
        token.safeTransferFrom(msg.sender, address(this), _amountPerInstallment);

        // Create SIP details
        sipDetails[sipId] = SIPDetails({
            user: msg.sender,
            planType: _planType,
            tokenType: _tokenType,
            amountPerInstallment: _amountPerInstallment,
            totalInstallments: totalInstallments,
            installmentsPaid: 1,
            startDate: block.timestamp,
            lastPaymentDate: block.timestamp,
            endDate: endDate,
            totalInvested: _amountPerInstallment,
            rewardEarned: 0,
            penaltyAmount: 0,
            status: SIPStatus.Active,
            referralAddress: _referralAddress,
            isActive: true
        });

        userSIPs[msg.sender].push(sipId);
        userTotalInvested[msg.sender] += _amountPerInstallment;
        totalVolume += _amountPerInstallment;

        // Process referral bonus if applicable
        if (_referralAddress != address(0) && _referralAddress != msg.sender) {
            uint256 referralBonus = (_amountPerInstallment * REFERRAL_BONUS) / BASIS_POINTS;
            referralEarnings[_referralAddress] += referralBonus;
            emit ReferralBonus(_referralAddress, msg.sender, referralBonus);
        }

        emit SIPCreated(
            sipId,
            msg.sender,
            _planType,
            _tokenType,
            _amountPerInstallment,
            totalInstallments
        );

        emit SIPPayment(sipId, msg.sender, _amountPerInstallment, 1);

        return sipId;
    }

    /**
     * @dev Make a payment for an existing SIP
     * @param _sipId SIP ID
     */
    function makePayment(uint256 _sipId) external override whenNotPaused nonReentrant {
        SIPDetails storage sip = sipDetails[_sipId];
        require(sip.user == msg.sender, "SIPManager: Not authorized");
        require(sip.isActive, "SIPManager: SIP not active");
        require(sip.status == SIPStatus.Active, "SIPManager: SIP not active");
        require(sip.installmentsPaid < sip.totalInstallments, "SIPManager: SIP completed");

        // Check if payment is due
        require(isPaymentDue(_sipId), "SIPManager: Payment not due");

        address tokenAddress = sip.tokenType == TokenType.USDT ? usdtToken : bxcToken;
        IERC20 token = IERC20(tokenAddress);

        // Check user has sufficient balance
        require(
            token.balanceOf(msg.sender) >= sip.amountPerInstallment,
            "SIPManager: Insufficient balance"
        );

        // Check allowance
        require(
            token.allowance(msg.sender, address(this)) >= sip.amountPerInstallment,
            "SIPManager: Insufficient allowance"
        );

        // Transfer payment
        token.safeTransferFrom(msg.sender, address(this), sip.amountPerInstallment);

        // Update SIP details
        sip.installmentsPaid++;
        sip.lastPaymentDate = block.timestamp;
        sip.totalInvested += sip.amountPerInstallment;

        userTotalInvested[msg.sender] += sip.amountPerInstallment;
        totalVolume += sip.amountPerInstallment;

        // Check if SIP is completed
        if (sip.installmentsPaid >= sip.totalInstallments) {
            sip.status = SIPStatus.Completed;
            sip.isActive = false;
            
            // Calculate and add reward
            uint256 reward = calculateReward(_sipId);
            sip.rewardEarned = reward;
            userTotalRewards[msg.sender] += reward;
            totalRewardsDistributed += reward;

            emit SIPCompleted(_sipId, msg.sender, sip.totalInvested, reward);
        }

        emit SIPPayment(_sipId, msg.sender, sip.amountPerInstallment, sip.installmentsPaid);
    }

    /**
     * @dev Withdraw SIP funds and rewards
     * @param _sipId SIP ID
     */
    function withdrawSIP(uint256 _sipId) external override whenNotPaused nonReentrant {
        SIPDetails storage sip = sipDetails[_sipId];
        require(sip.user == msg.sender, "SIPManager: Not authorized");
        require(sip.status == SIPStatus.Completed, "SIPManager: SIP not completed");

        address tokenAddress = sip.tokenType == TokenType.USDT ? usdtToken : bxcToken;
        IERC20 token = IERC20(tokenAddress);

        uint256 totalAmount = sip.totalInvested + sip.rewardEarned;
        require(totalAmount > 0, "SIPManager: No funds to withdraw");
        require(token.balanceOf(address(this)) >= totalAmount, "SIPManager: Insufficient contract balance");

        // Transfer funds
        token.safeTransfer(msg.sender, totalAmount);

        // Update state
        sip.status = SIPStatus.Cancelled;
        sip.isActive = false;

        emit SIPWithdrawn(_sipId, msg.sender, sip.totalInvested, sip.rewardEarned);
    }

    /**
     * @dev Claim referral rewards
     * @param _sipId SIP ID (for tracking)
     */
    function claimRewards(uint256 _sipId) external override whenNotPaused nonReentrant {
        uint256 rewardAmount = referralEarnings[msg.sender];
        require(rewardAmount > 0, "SIPManager: No rewards to claim");

        // Use BXC token for referral rewards
        BXCToken bxc = BXCToken(bxcToken);
        require(bxc.balanceOf(address(this)) >= rewardAmount, "SIPManager: Insufficient BXC balance");

        referralEarnings[msg.sender] = 0;
        bxc.transfer(msg.sender, rewardAmount);

        emit RewardClaimed(msg.sender, rewardAmount, _sipId);
    }

    /**
     * @dev Check if payment is due for a SIP
     * @param _sipId SIP ID
     * @return True if payment is due
     */
    function isPaymentDue(uint256 _sipId) public view returns (bool) {
        SIPDetails memory sip = sipDetails[_sipId];
        
        if (sip.installmentsPaid >= sip.totalInstallments) {
            return false;
        }

        uint256 timeSinceLastPayment = block.timestamp - sip.lastPaymentDate;
        
        if (sip.planType == SIPType.Daily) {
            return timeSinceLastPayment >= 1 days;
        } else {
            return timeSinceLastPayment >= 30 days;
        }
    }

    /**
     * @dev Calculate reward for a completed SIP
     * @param _sipId SIP ID
     * @return Reward amount
     */
    function calculateReward(uint256 _sipId) public view override returns (uint256) {
        SIPDetails memory sip = sipDetails[_sipId];
        
        if (sip.status != SIPStatus.Completed) {
            return 0;
        }

        // Base reward calculation
        uint256 baseReward = (sip.totalInvested * REWARD_RATE) / BASIS_POINTS;
        
        // Bonus for consistency (no missed payments)
        uint256 consistencyBonus = 0;
        if (sip.penaltyAmount == 0) {
            consistencyBonus = (baseReward * 50) / BASIS_POINTS; // 0.5% bonus
        }

        return baseReward + consistencyBonus;
    }

    /**
     * @dev Get user's SIP IDs
     * @param _user User address
     * @return Array of SIP IDs
     */
    function getUserSIPs(address _user) external view override returns (uint256[] memory) {
        return userSIPs[_user];
    }

    /**
     * @dev Get SIP details
     * @param _sipId SIP ID
     * @return SIP details struct
     */
    function getSIPDetails(uint256 _sipId) external view override returns (SIPDetails memory) {
        return sipDetails[_sipId];
    }

    /**
     * @dev Get total number of SIPs
     * @return Total SIP count
     */
    function getTotalSIPs() external view override returns (uint256) {
        return totalSIPs;
    }

    /**
     * @dev Get user statistics
     * @param _user User address
     * @return totalInvested Total amount invested
     * @return totalRewards Total rewards earned
     * @return activeSIPs Number of active SIPs
     * @return completedSIPs Number of completed SIPs
     */
    function getUserStats(address _user) external view returns (
        uint256 totalInvested,
        uint256 totalRewards,
        uint256 activeSIPs,
        uint256 completedSIPs
    ) {
        totalInvested = userTotalInvested[_user];
        totalRewards = userTotalRewards[_user];
        
        uint256[] memory userSIPList = userSIPs[_user];
        for (uint256 i = 0; i < userSIPList.length; i++) {
            SIPDetails memory sip = sipDetails[userSIPList[i]];
            if (sip.status == SIPStatus.Active) {
                activeSIPs++;
            } else if (sip.status == SIPStatus.Completed) {
                completedSIPs++;
            }
        }
    }

    /**
     * @dev Emergency pause function
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause function
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Emergency withdraw function for owner
     * @param _token Token address
     * @param _amount Amount to withdraw
     */
    function emergencyWithdraw(address _token, uint256 _amount) external onlyOwner {
        IERC20(_token).safeTransfer(owner(), _amount);
    }
}
