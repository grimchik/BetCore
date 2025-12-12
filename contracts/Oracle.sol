// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Oracle
/// @notice Simple owner-controlled oracle to report event outcomes
contract Oracle {
    address public owner;
    mapping(bytes32 => uint8) public outcomes; // 0 = unset

    event OutcomeReported(bytes32 indexed eventId, uint8 outcome);

    modifier onlyOwner() {
        require(msg.sender == owner, "Oracle: caller is not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function reportOutcome(bytes32 eventId, uint8 outcome) external onlyOwner {
        require(outcomes[eventId] == 0, "Oracle: outcome already set");
        require(outcome != 0, "Oracle: invalid outcome");
        outcomes[eventId] = outcome;
        emit OutcomeReported(eventId, outcome);
    }

    function setOwner(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Oracle: zero address");
        owner = newOwner;
    }
}
