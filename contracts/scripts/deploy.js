const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const BetToken = await hre.ethers.deployContract("BetToken", [hre.ethers.parseUnits("1000000")]);
  await BetToken.waitForDeployment();
  console.log("BetToken deployed to:", await BetToken.getAddress());

  const Oracle = await hre.ethers.deployContract("Oracle");
  await Oracle.waitForDeployment();
  console.log("Oracle deployed to:", await Oracle.getAddress());

  const BettingMarket = await hre.ethers.deployContract("BettingMarket", [await BetToken.getAddress(), await Oracle.getAddress()]);
  await BettingMarket.waitForDeployment();
  console.log("BettingMarket deployed to:", await BettingMarket.getAddress());

  // Print addresses for backend
  console.log("ADDRESSES:\n", {
    BetToken: await BetToken.getAddress(),
    Oracle: await Oracle.getAddress(),
    BettingMarket: await BettingMarket.getAddress()
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
