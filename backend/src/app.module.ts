import { Module } from '@nestjs/common';
import { BetCoreController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { SolanaModule } from './solana/solana.module';

@Module({
  imports: [SolanaModule],
  controllers: [BetCoreController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
