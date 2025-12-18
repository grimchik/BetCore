import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { BetCoreProgram } from "../target/types/bet_core_program";
import { createMint, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { SystemProgram } from "@solana/web3.js";


describe("bet_core_program", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.betCoreProgram as Program<BetCoreProgram>;

  it("Is initialized!", async () => {
  const provider = anchor.getProvider() as anchor.AnchorProvider;
  const program = anchor.workspace
    .betCoreProgram as Program<BetCoreProgram>;

  const payer = (provider.wallet as anchor.Wallet).payer;

  if (!payer) {
    throw new Error("Wallet payer is undefined");
  }
  const mint = await createMint(
    provider.connection,
    payer,
    provider.wallet.publicKey,
    null,
    9
  );

  const config = anchor.web3.Keypair.generate();
  const vault = anchor.web3.Keypair.generate();

  await program.methods
    .initialize()
    .accounts({
      config: config.publicKey,
      vault: vault.publicKey,
      mint,
      admin: provider.wallet.publicKey,
    })
    .signers([config, vault])
    .rpc();
});
});
