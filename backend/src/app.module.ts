import { Module } from '@nestjs/common';
import { BetCoreController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';

@Module({
  imports: [],
  controllers: [BetCoreController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
