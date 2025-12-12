// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title BetToken
/// @notice Simple ERC20 token used for betting within the system
contract BetToken is ERC20 {
    constructor(uint256 initialSupply) ERC20("BetToken", "BET") {
        _mint(msg.sender, initialSupply);
    }

    /// @notice Mint new tokens (owner-only in deployments if desired)
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}
