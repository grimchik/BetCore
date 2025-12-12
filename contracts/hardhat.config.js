require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.19",
  networks: {
    localhost: {
      url: process.env.LOCAL_RPC || "http://127.0.0.1:8545"
    }
  }
};
