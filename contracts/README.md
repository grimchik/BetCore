# BetCore Contracts

This folder contains Solidity contracts and a minimal Hardhat scaffold for local development.

Quick start:

1. cd contracts
2. npm install
3. npm run compile
4. Start a local RPC (e.g. `npx hardhat node`) and then `npm run deploy`

Contracts:
- `BetToken.sol` — simple ERC20 token used for staking
- `Oracle.sol` — owner-controlled oracle for reporting outcomes
- `BettingMarket.sol` — create markets, place bets, resolve and claim payouts
