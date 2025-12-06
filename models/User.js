import { DataTypes } from 'sequelize';
import sequelize from './index.js';

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING, allowNull: false },
    balance: { type: DataTypes.DECIMAL(18,2), defaultValue: 0 },
    currency: { type: DataTypes.STRING },
    role: { type: DataTypes.STRING, allowNull: false },
    wallet_id: { type: DataTypes.BIGINT }
}, {
    tableName: 'users',
    timestamps: false
});

export default User;
