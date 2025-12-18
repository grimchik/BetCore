import { Injectable, OnModuleInit } from "@nestjs/common";
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { createAnchorProvider } from "./anchor";
import * as path from "path";

const idlPath = path.resolve(
  process.cwd(),
  "bet_core_program/target/idl/bet_core_program.json"
);


const idl = require(idlPath);

@Injectable()
export class SolanaService implements OnModuleInit {
  private program!: Program;

  onModuleInit() {
    // 1️⃣ Provider
    const provider = createAnchorProvider();
    anchor.setProvider(provider);

    this.program = new Program(
      idl as anchor.Idl,
      provider
    );
  }

  async placeBet(params: {
    userWallet: string;
    amount: number;
    eventId: number;
    odds: number;
  }): Promise<string> {
    const user = new PublicKey(params.userWallet);
    const bet = anchor.web3.Keypair.generate();

    // ⚠️ ВРЕМЕННО — потом заменим на PDA
    const userToken = new PublicKey(process.env.USER_TOKEN_ACCOUNT!);
    const vault = new PublicKey(process.env.VAULT_TOKEN_ACCOUNT!);

    const txSignature = await this.program.methods
      .placeBet(
        new anchor.BN(params.amount),
        new anchor.BN(params.eventId),
        new anchor.BN(params.odds)
      )
      .accounts({
        user,
        userToken,
        vault,
        bet: bet.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .signers([bet])
      .rpc();

    return txSignature;
  }
}
