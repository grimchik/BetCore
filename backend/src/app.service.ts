import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { SolanaService } from './solana/solana.service';

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly solanaService: SolanaService,
  ) {}

  // ───────────────────────────────────────────────
  // PROFILE
  // ───────────────────────────────────────────────

  async getProfile(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        balance: true,
        role: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getUserBets(userId: number) {
    return this.prisma.bets.findMany({
      where: { user_id: userId },
      include: { events: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getUpcomingEvents() {
    return this.prisma.events.findMany({
      where: { status: 'UPCOMING' },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true,
      },
      orderBy: { start_date: 'asc' },
    });
  }

  async getActiveEvents() {
    return this.prisma.events.findMany({
      where: { status: 'LIVE' },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true,
      },
      orderBy: { start_date: 'asc' },
    });
  }

  async getEventDetails(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      include: {
        teams_events_team_aToteams: true,
        teams_events_team_bToteams: true,
      },
    });

    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async getLastMatches(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
    });

    if (!event) throw new NotFoundException('Event not found');

    const [teamA, teamB] = await Promise.all([
      this.prisma.teams.findUnique({ where: { id: event.team_a! } }),
      this.prisma.teams.findUnique({ where: { id: event.team_b! } }),
    ]);

    return {
      teamA: teamA?.stats,
      teamB: teamB?.stats,
    };
  }

  async getBalance(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { balance: true },
    });

    if (!user) throw new NotFoundException('User not found');
    return { balance: user.balance };
  }

  async getEventOdds(eventId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      select: {
        odds_team_a_win: true,
        odds_team_b_win: true,
        odds_draw: true,
      },
    });

    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  // ───────────────────────────────────────────────
  // BETS (CORE LOGIC)
  // ───────────────────────────────────────────────

  async createBet(userWallet: string, body: any) {
  const { eventId, amount, outcome, signature, odds } = body;

  if (!eventId || !amount || !outcome || !signature) {
    throw new BadRequestException('Missing required fields');
  }

  // 1. Находим пользователя по кошельку
  // (Предполагаем, что юзер уже есть в БД. Если нет - создайте или киньте ошибку)
  const user = await this.prisma.users.findFirst({
    where: { wallet_address: userWallet },
  });
  
  if (!user) throw new NotFoundException('User not found');

  // 2. Валидацию баланса можно убрать или оставить как "double check", 
  // но реальный баланс уже списался в блокчейне.
  
  // 3. Сохраняем ставку в БД
  return this.prisma.$transaction(async (tx) => {
    // Обновляем баланс в локальной базе (для красоты UI)
    await tx.users.update({
      where: { id: user.id },
      data: {
        balance: { decrement: amount },
      },
    });

    // Создаем запись ставки
    const bet = await tx.bets.create({
      data: {
        user_id: user.id,
        event_id: Number(eventId),
        amount: Number(amount),
        outcome: outcome,
        potential_win: amount * odds, // Считаем выигрыш
        status: 'PENDING', // Пока ждем матча
        solana_bet: signature, // <-- СОХРАНЯЕМ ХЕШ ТРАНЗАКЦИИ
      },
    });

    // Логируем транзакцию
    await tx.transactions.create({
      data: {
        user_id: user.id,
        amount: -amount,
        status: 'COMPLETED',
        date: new Date(),
        bet_id: bet.id,
        type: 'BET',
        solana_tx_hash: signature,
      },
    });

    return bet;
  });
}
}
