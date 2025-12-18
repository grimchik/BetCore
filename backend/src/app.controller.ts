import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  Request,
  ParseIntPipe
} from '@nestjs/common';
import { AppService } from './app.service';

@Controller('api/v1/betCore')
export class BetCoreController {
  constructor(private readonly service: AppService) {}

  @Get('profile/:id')
  getProfile(@Param("id", ParseIntPipe) id: number) {
    return this.service.getProfile(id);
  }

  @Get('profile/:id/bets')
  getUserBets(@Param("id", ParseIntPipe) id: number) {
    return this.service.getUserBets(id);
  }

  @Get('events/active')
  getActiveEvents() {
    return this.service.getActiveEvents();
  }

  @Get('events/live')
  getLiveEvents() {
    return this.service.getUpcomingEvents();
  }

  @Get('events/:id')
  getEvent(@Param('id') id: string) {
    return this.service.getEventDetails(Number(id));
  }

  @Get('events/:id/last-matches')
  getEventLastMatches(@Param('id') id: string) {
    return this.service.getLastMatches(Number(id));
  }

  @Get('bets/event/:id/odds')
  getEventOdds(@Param('id') id: string) {
    return this.service.getEventOdds(Number(id));
  }

  @Get('profile/:id/balance')
  async getBalance(@Param('id') id: number) {
    return this.service.getBalance(id);
  }

  @Post('bets/create/:userWallet') // Лучше использовать wallet address для поиска юзера
createBet(
  @Param('userWallet') userWallet: string, // Или id, если у вас юзер залогинен
  @Body() body: any
) {
  // body теперь содержит { eventId, amount, outcome, signature }
  return this.service.createBet(userWallet, body);
}
}
