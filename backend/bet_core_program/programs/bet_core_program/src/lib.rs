use anchor_lang::prelude::*;
use anchor_spl::token::{
    self,
    Mint,
    Token,
    TokenAccount,
    Transfer,
};


    declare_id!("AEdN6BmvbcE9gNi3apWX1EQjMBe8K1qccdRC79aZ5K61");
    #[program]
    pub mod bet_core_program {
        use super::*;

        pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
            let config = &mut ctx.accounts.config;
            config.admin = ctx.accounts.admin.key();
            config.mint = ctx.accounts.mint.key();
            config.vault = ctx.accounts.vault.key();
            Ok(())
        }

        pub fn place_bet(
            ctx: Context<PlaceBet>,
            amount: u64,
            event_id: u64,
            odds: u64,
        ) -> Result<()> {
            require!(amount > 0, ErrorCode::InvalidAmount);

            let cpi_accounts = Transfer {
                from: ctx.accounts.user_token.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
                authority: ctx.accounts.user.to_account_info(),
            };

            let cpi_ctx = CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                cpi_accounts,
            );

            token::transfer(cpi_ctx, amount)?;

            let bet = &mut ctx.accounts.bet;
            bet.user = ctx.accounts.user.key();
            bet.amount = amount;
            bet.event_id = event_id;
            bet.odds = odds;
            bet.status = BetStatus::Pending;

            Ok(())
        }
    }

   #[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(init, payer = admin, space = 8 + Config::SIZE)]
    pub config: Account<'info, Config>,

    #[account(
        init,
        payer = admin,
        token::mint = mint,
        token::authority = admin
    )]
    pub vault: Account<'info, TokenAccount>,

    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub rent: Sysvar<'info, Rent>,
}

    #[derive(Accounts)]
    pub struct PlaceBet<'info> {
        #[account(mut)]
        pub user: Signer<'info>,

        #[account(mut)]
        pub user_token: Account<'info, TokenAccount>,

        #[account(mut)]
        pub vault: Account<'info, TokenAccount>,

        #[account(init, payer = user, space = 8 + Bet::SIZE)]
        pub bet: Account<'info, Bet>,

        pub token_program: Program<'info, Token>,
        pub system_program: Program<'info, System>,
    }

    // -------------------------
    // DATA
    // -------------------------

    #[account]
    pub struct Config {
        pub admin: Pubkey,
        pub mint: Pubkey,
        pub vault: Pubkey,
    }

    impl Config {
        pub const SIZE: usize = 32 + 32 + 32;
    }

    #[account]
    pub struct Bet {
        pub user: Pubkey,
        pub amount: u64,
        pub event_id: u64,
        pub odds: u64,
        pub status: BetStatus,
    }

    impl Bet {
        pub const SIZE: usize = 32 + 8 + 8 + 8 + 1;
    }

    #[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
    pub enum BetStatus {
        Pending,
        Won,
        Lost,
    }

    #[error_code]
    pub enum ErrorCode {
        #[msg("Invalid bet amount")]
        InvalidAmount,
    }
