-- CreateEnum
CREATE TYPE "bet_status" AS ENUM ('PENDING', 'WON', 'LOST', 'CANCELLED');

-- CreateEnum
CREATE TYPE "event_result" AS ENUM ('TEAM_A_WIN', 'TEAM_B_WIN', 'DRAW');

-- CreateEnum
CREATE TYPE "event_status" AS ENUM ('UPCOMING', 'LIVE', 'FINISHED');

-- CreateEnum
CREATE TYPE "transaction_status" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "bets" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "event_id" INTEGER,
    "outcome" VARCHAR(255),
    "amount" DECIMAL(18,2),
    "potential_win" DECIMAL(18,2),
    "status" "bet_status",
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "solana_bet" TEXT NOT NULL,

    CONSTRAINT "bets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" SERIAL NOT NULL,
    "league" VARCHAR(255) NOT NULL,
    "team_a" INTEGER,
    "team_b" INTEGER,
    "start_date" TIMESTAMP(6),
    "status" "event_status",
    "result" "event_result",
    "odds_team_a_win" DECIMAL(10,2),
    "odds_team_b_win" DECIMAL(10,2),
    "odds_draw" DECIMAL(10,2),

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teams" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "sport_type" VARCHAR(255) NOT NULL,
    "logo" VARCHAR(500),
    "country" VARCHAR(200) NOT NULL,
    "stats" TEXT,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "amount" DECIMAL(18,2),
    "status" "transaction_status",
    "date" TIMESTAMP(6),
    "bet_id" INTEGER,
    "solana_tx_hash" VARCHAR(100),
    "type" TEXT NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(300) NOT NULL,
    "balance" DECIMAL(18,2) DEFAULT 0,
    "currency" VARCHAR(20),
    "role" VARCHAR(10) NOT NULL,
    "wallet_address" VARCHAR(44),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "bets" ADD CONSTRAINT "bets_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bets" ADD CONSTRAINT "bets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_team_a_fkey" FOREIGN KEY ("team_a") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_team_b_fkey" FOREIGN KEY ("team_b") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_bet_id_fkey" FOREIGN KEY ("bet_id") REFERENCES "bets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
