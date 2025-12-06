import { DataTypes } from 'sequelize';
import sequelize from './index.js';
import User from './User.js';
import Bet from './Bet.js';

const Transaction = sequelize.define('Transaction', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    user_id: { type: DataTypes.BIGINT, references: { model: User, key: 'id' } },
    amount: { type: DataTypes.DECIMAL(18,2) },
    status: { type: DataTypes.ENUM('PENDING','COMPLETED','FAILED') },
    date: { type: DataTypes.DATE },
    bet_id: { type: DataTypes.BIGINT, references: { model: Bet, key: 'id' } }
}, {
    tableName: 'transactions',
    timestamps: false
});

export default Transaction;
