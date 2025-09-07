// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface ISIPManager {
    enum SIPType { Daily, Monthly }
    enum TokenType { USDT, BXC }
    enum SIPStatus { Active, Completed, Cancelled, Paused }

    struct SIPDetails {
        address user;
        SIPType planType;
        TokenType tokenType;
        uint256 amountPerInstallment;
        uint256 totalInstallments;
        uint256 installmentsPaid;
        uint256 startDate;
        uint256 lastPaymentDate;
        uint256 endDate;
        uint256 totalInvested;
        uint256 rewardEarned;
        uint256 penaltyAmount;
        SIPStatus status;
        address referralAddress;
        bool isActive;
    }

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

    function createSIP(
        SIPType _planType,
        TokenType _tokenType,
        uint256 _amountPerInstallment,
        uint256 _durationInDays,
        address _referralAddress
    ) external returns (uint256);

    function makePayment(uint256 _sipId) external;

    function withdrawSIP(uint256 _sipId) external;

    function claimRewards(uint256 _sipId) external;

    function getUserSIPs(address _user) external view returns (uint256[] memory);

    function getSIPDetails(uint256 _sipId) external view returns (SIPDetails memory);

    function calculateReward(uint256 _sipId) external view returns (uint256);

    function getTotalSIPs() external view returns (uint256);
}
