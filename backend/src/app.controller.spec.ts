import { Test, TestingModule } from '@nestjs/testing';
import { BetCoreController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: BetCoreController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [BetCoreController],
      providers: [AppService],
    }).compile();

    appController = app.get<BetCoreController>(BetCoreController);
  });

  describe('root', () => {
  });
});
