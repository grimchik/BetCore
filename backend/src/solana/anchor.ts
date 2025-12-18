import * as anchor from "@coral-xyz/anchor";
import { Connection, Keypair } from "@solana/web3.js";
import { readFileSync } from "fs";
import { join } from "path";

export function createAnchorProvider() {
  const connection = new Connection(
    "http://127.0.0.1:8899",
    "confirmed"
  );

  const walletKeypair = Keypair.fromSecretKey(
    Uint8Array.from(
      JSON.parse(
        readFileSync(
          join(process.cwd(), "solana-wallet.json"),
          "utf-8"
        )
      )
    )
  );

  const wallet = new anchor.Wallet(walletKeypair);

  return new anchor.AnchorProvider(
    connection,
    wallet,
    { commitment: "confirmed" }
  );
}
