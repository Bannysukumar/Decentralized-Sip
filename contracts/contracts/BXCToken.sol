// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title BXCToken
 * @dev BXC Token for SIP Platform
 * Features:
 * - Mintable by owner
 * - Burnable by users
 * - Pausable for emergency stops
 * - Reentrancy protection
 */
contract BXCToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable, ReentrancyGuard {
    uint256 public constant MAX_SUPPLY = 1000000000 * 10**18; // 1 billion tokens
    uint256 public constant INITIAL_SUPPLY = 100000000 * 10**18; // 100 million tokens

    mapping(address => bool) public minters;
    mapping(address => bool) public blacklisted;

    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    event Blacklisted(address indexed account);
    event Unblacklisted(address indexed account);

    constructor() ERC20("BXC Token", "BXC") {
        _mint(msg.sender, INITIAL_SUPPLY);
        minters[msg.sender] = true;
    }

    modifier onlyMinter() {
        require(minters[msg.sender], "BXCToken: Only minters can call this function");
        _;
    }

    modifier notBlacklisted(address account) {
        require(!blacklisted[account], "BXCToken: Account is blacklisted");
        _;
    }

    /**
     * @dev Add a minter address
     * @param _minter Address to be added as minter
     */
    function addMinter(address _minter) external onlyOwner {
        require(_minter != address(0), "BXCToken: Invalid minter address");
        minters[_minter] = true;
        emit MinterAdded(_minter);
    }

    /**
     * @dev Remove a minter address
     * @param _minter Address to be removed from minters
     */
    function removeMinter(address _minter) external onlyOwner {
        require(_minter != address(0), "BXCToken: Invalid minter address");
        minters[_minter] = false;
        emit MinterRemoved(_minter);
    }

    /**
     * @dev Mint tokens to a specific address
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyMinter {
        require(to != address(0), "BXCToken: Cannot mint to zero address");
        require(totalSupply() + amount <= MAX_SUPPLY, "BXCToken: Exceeds max supply");
        _mint(to, amount);
    }

    /**
     * @dev Blacklist an address
     * @param account Address to blacklist
     */
    function blacklist(address account) external onlyOwner {
        require(account != address(0), "BXCToken: Invalid account address");
        blacklisted[account] = true;
        emit Blacklisted(account);
    }

    /**
     * @dev Remove address from blacklist
     * @param account Address to unblacklist
     */
    function unblacklist(address account) external onlyOwner {
        require(account != address(0), "BXCToken: Invalid account address");
        blacklisted[account] = false;
        emit Unblacklisted(account);
    }

    /**
     * @dev Pause token transfers
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause token transfers
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Override _beforeTokenTransfer to include blacklist check and pausable
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override(ERC20, ERC20Pausable) notBlacklisted(from) notBlacklisted(to) {
        super._beforeTokenTransfer(from, to, amount);
    }

    /**
     * @dev Get token decimals
     * @return Number of decimals (18)
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
