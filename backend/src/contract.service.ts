import { Injectable } from '@nestjs/common';
import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ContractService {
  private provider: ethers.JsonRpcProvider;
  private signer?: ethers.Signer;

  constructor() {
    const rpc = process.env.CONTRACT_RPC || 'http://127.0.0.1:8545';
    this.provider = new ethers.JsonRpcProvider(rpc);

    const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
    if (privateKey) {
      this.signer = new ethers.Wallet(privateKey, this.provider);
    }
  }

  getProvider() {
    return this.provider;
  }

  getSigner() {
    return this.signer || this.provider.getSigner();
  }

  // Load ABI JSON produced by Hardhat. `artifactPath` is path to compiled artifact JSON.
  loadAbi(artifactPath: string) {
    const p = path.resolve(artifactPath);
    const json = JSON.parse(fs.readFileSync(p, 'utf8'));
    return json.abi;
  }

  getContractAt(artifactPath: string, address: string) {
    const abi = this.loadAbi(artifactPath);
    return new ethers.Contract(address, abi, this.getSigner());
  }
}
