import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client'; // проверь путь к PrismaService
import { PrismaService } from './prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, balance: true, role: true }
    });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async getUserBets(userId: number) {
    return this.prisma.bets.findMany({
      where: { user_id: userId },
      include: {
        events: true
      },
      orderBy: { created_at: 'desc' }
    });
  }

  async getUpcomingEvents() {
    return this.prisma.events.findMany({
      where: {
        status: 'UPCOMING'
      },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true
      },
      orderBy: { start_date: 'asc' }
    });
  }

  async getActiveEvents() {
    return this.prisma.events.findMany({
      where: {
        status: 'LIVE'
      },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true
      },
      orderBy: { start_date: 'asc' }
    });
  }


  async getEventDetails(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true
      }
    });

    if (!event) throw new NotFoundException('Event not found');

    return event;
  }

  async getLastMatches(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
    });

    const team1 = await this.prisma.teams.findUnique({
      where:{id: event?.team_a!}
    });

    const team2 = await this.prisma.teams.findUnique({
      where:{id: event?.team_b!}
    });

    if (!event) throw new NotFoundException('Event not found');

    return {teamA: team1?.stats, teamB: team2?.stats};

  }

  async getBalance(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: Number(userId) },
      select: { balance: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      balance: user.balance,
    };
  }

  async getEventOdds(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      select: {
        odds_team_a_win: true,
        odds_team_b_win: true,
        odds_draw: true
      }
    });

    if (!event) throw new NotFoundException('Event not found');

    return event;
  }

  // ───────────────────────────────────────────────
  // BETS
  // ───────────────────────────────────────────────

  async createBet(userId: number, body: any) {
    const { eventId, amount, outcome } = body;

    if (!eventId || !amount || !outcome) {
      throw new BadRequestException('Missing required fields');
    }

    const user = await this.prisma.users.findUnique({
      where: { id: userId }
    });

    if (!user) throw new NotFoundException('User not found');

    if (user.balance! < amount) {
      throw new BadRequestException('Not enough balance');
    }

    const event = await this.prisma.events.findUnique({
      where: { id: Number(eventId) }
    });

    if (!event) throw new NotFoundException('Event not found');

    let coeff = 0;
    if (outcome === 'TEAM_A_WIN') coeff = Number(event.odds_team_a_win);
    if (outcome === 'TEAM_B_WIN') coeff = Number(event.odds_team_b_win);
    if (outcome === 'DRAW') coeff = Number(event.odds_draw);

    if (!coeff || coeff <= 0) {
      throw new BadRequestException('Invalid outcome');
    }

    const potentialWin = amount * coeff;

    const bet = await this.prisma.$transaction(async (tx) => {
    
      await tx.users.update({
        where: { id: userId },
        data: { balance: { decrement: amount } }
      });

      const createdBet = await tx.bets.create({
        data: {
          user_id: userId,
          event_id: event.id,
          amount,
          outcome,
          potential_win: potentialWin,
          status: 'PENDING'
        }
      });

      await tx.transactions.create({
        data: {
          user_id: userId,
          amount: -amount,
          status: 'COMPLETED',
          date: new Date(),
          bet_id: createdBet.id
        }
      });

      return createdBet;
    });

    return bet;
  }

  getHello(): string {
    return 'Hello World!';
  }
}
