# Установка зависимостей для проекта BetCore-backend

Ниже — набор команд для быстрого развёртывания на другой машине. Примеры для PowerShell (Windows) и bash (Linux/macOS). Предполагается, что Node.js (рекомендуется >=18) и npm установлены.

## Проверка окружения

PowerShell / bash:

```powershell
node -v
npm -v
git --version
```

## Контракты (Hardhat)

PowerShell:

```powershell
cd C:\path\to\BetCore-backend\contracts
npm install
npx hardhat compile
# В отдельном окне терминала запустите локальную ноду
npx hardhat node
# В другом терминале задеплойте на localhost
npm run deploy
```

bash:

```bash
cd /path/to/BetCore-backend/contracts
npm install
npx hardhat compile
# В отдельном терминале
npx hardhat node
# В другом терминале
npm run deploy
```

Опционально (если нужно распарсить PDF):

```powershell
# cd contracts
npm install pdf-parse
node scripts/extract.js
```

## Backend (NestJS)

PowerShell:

```powershell
cd C:\path\to\BetCore-backend\backend
npm install
# Опционально установить Nest CLI глобально
npm i -g @nestjs/cli
# Пример запуска
# $env:CONTRACT_RPC='http://127.0.0.1:8545'
npm run start:dev
```

bash:

```bash
cd /path/to/BetCore-backend/backend
npm install
# npm i -g @nestjs/cli  # опционально
export CONTRACT_RPC='http://127.0.0.1:8545'
npm run start:dev
```

## Примечания
- Контракты: `hardhat` и `@openzeppelin/contracts` указаны в `contracts/package.json` (devDependencies).\
- Backend использует `ethers` (версия 6.x) и NestJS 11.x — все зависимости указаны в `backend/package.json`.
- При деплое скрипт печатает адреса контрактов — сохраните их и при необходимости подставьте в конфиг бэкенда.
- Никогда не коммитьте приватные ключи в репозиторий; используйте `.env` или секретный менеджер.
