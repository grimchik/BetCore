// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title BettingMarket
/// @notice Lightweight betting market using an ERC20 token for stakes
contract BettingMarket is Ownable {
    IERC20 public token;
    address public oracle; // address allowed to resolve outcomes
    uint16 public constant MAX_FEE_BPS = 1000; // 10%

    struct Market {
        bool exists;
        uint8 outcomeCount;
        uint256 bettingDeadline;
        uint256 totalStaked;
        bool resolved;
        uint8 winningOutcome; // 1..N
        uint16 feeBps; // basis points: 100 = 1%
    }

    // eventId => Market
    mapping(bytes32 => Market) public markets;

    // eventId => outcome => total staked
    mapping(bytes32 => mapping(uint8 => uint256)) public totalPerOutcome;

    // eventId => user => outcome => amount
    mapping(bytes32 => mapping(address => mapping(uint8 => uint256))) public userBets;

    // eventId => user => claimed
    mapping(bytes32 => mapping(address => bool)) public claimed;

    event MarketCreated(bytes32 indexed eventId, uint8 outcomeCount, uint256 deadline, uint16 feeBps);
    event BetPlaced(bytes32 indexed eventId, address indexed user, uint8 outcome, uint256 amount);
    event MarketResolved(bytes32 indexed eventId, uint8 winningOutcome);
    event PayoutClaimed(bytes32 indexed eventId, address indexed user, uint256 amount);

    constructor(address tokenAddress, address oracleAddress) {
        require(tokenAddress != address(0), "BettingMarket: token zero");
        token = IERC20(tokenAddress);
        oracle = oracleAddress;
    }

    modifier onlyOracleOrOwner() {
        require(msg.sender == oracle || msg.sender == owner(), "caller not oracle/owner");
        _;
    }

    function setOracle(address _oracle) external onlyOwner {
        oracle = _oracle;
    }

    /// @notice Create a new market (event)
    function createMarket(bytes32 eventId, uint8 outcomeCount, uint256 bettingDeadline, uint16 feeBps) external onlyOwner {
        require(!markets[eventId].exists, "market exists");
        require(outcomeCount >= 2, "need at least two outcomes");
        require(feeBps <= MAX_FEE_BPS, "fee too high");

        markets[eventId] = Market({
            exists: true,
            outcomeCount: outcomeCount,
            bettingDeadline: bettingDeadline,
            totalStaked: 0,
            resolved: false,
            winningOutcome: 0,
            feeBps: feeBps
        });

        emit MarketCreated(eventId, outcomeCount, bettingDeadline, feeBps);
    }

    /// @notice Place a bet on a specific outcome. Caller must approve tokens first.
    function placeBet(bytes32 eventId, uint8 outcome, uint256 amount) external {
        Market storage m = markets[eventId];
        require(m.exists, "market not found");
        require(block.timestamp <= m.bettingDeadline, "betting closed");
        require(!m.resolved, "market resolved");
        require(outcome >= 1 && outcome <= m.outcomeCount, "invalid outcome");
        require(amount > 0, "amount zero");

        // transfer tokens
        require(token.transferFrom(msg.sender, address(this), amount), "transfer failed");

        userBets[eventId][msg.sender][outcome] += amount;
        totalPerOutcome[eventId][outcome] += amount;
        m.totalStaked += amount;

        emit BetPlaced(eventId, msg.sender, outcome, amount);
    }

    /// @notice Resolve market by reporting the winning outcome
    function resolveMarket(bytes32 eventId, uint8 winningOutcome) external onlyOracleOrOwner {
        Market storage m = markets[eventId];
        require(m.exists, "market not found");
        require(!m.resolved, "already resolved");
        require(winningOutcome >= 1 && winningOutcome <= m.outcomeCount, "invalid outcome");

        m.resolved = true;
        m.winningOutcome = winningOutcome;

        emit MarketResolved(eventId, winningOutcome);
    }

    /// @notice Claim payout for a resolved market
    function claimPayout(bytes32 eventId) external {
        Market storage m = markets[eventId];
        require(m.exists, "market not found");
        require(m.resolved, "not resolved");
        require(!claimed[eventId][msg.sender], "already claimed");

        uint8 win = m.winningOutcome;
        uint256 userStake = userBets[eventId][msg.sender][win];
        require(userStake > 0, "no winning stake");

        uint256 totalWinningStake = totalPerOutcome[eventId][win];
        uint256 fee = (m.totalStaked * m.feeBps) / 10000;
        uint256 poolAfterFee = m.totalStaked - fee;

        // payout proportional to stake
        uint256 payout = (userStake * poolAfterFee) / totalWinningStake;

        claimed[eventId][msg.sender] = true;

        require(token.transfer(msg.sender, payout), "payout failed");

        emit PayoutClaimed(eventId, msg.sender, payout);
    }

    /// @notice Admin can withdraw fees after resolution
    function withdrawFees(bytes32 eventId, address to) external onlyOwner {
        Market storage m = markets[eventId];
        require(m.exists, "market not found");
        require(m.resolved, "not resolved");

        uint256 fee = (m.totalStaked * m.feeBps) / 10000;
        require(fee > 0, "no fee");
        // set fee to 0 to prevent re-withdrawal
        m.feeBps = 0;
        require(token.transfer(to, fee), "fee transfer failed");
    }
}
