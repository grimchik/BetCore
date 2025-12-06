import { DataTypes } from 'sequelize';
import sequelize from './index.js';
import User from './User.js';
import Event from './Event.js';

const Bet = sequelize.define('Bet', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    user_id: { type: DataTypes.BIGINT, references: { model: User, key: 'id' } },
    event_id: { type: DataTypes.BIGINT, references: { model: Event, key: 'id' } },
    outcome: { type: DataTypes.STRING },
    amount: { type: DataTypes.DECIMAL(18,2) },
    potential_win: { type: DataTypes.DECIMAL(18,2) },
    status: { type: DataTypes.ENUM('PENDING','WON','LOST','CANCELLED') },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
    tableName: 'bets',
    timestamps: false
});

export default Bet;
