import { DataTypes } from 'sequelize';
import sequelize from './index.js';

const Team = sequelize.define('Team', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    sport_type: { type: DataTypes.STRING, allowNull: false },
    logo: { type: DataTypes.STRING },
    country: { type: DataTypes.STRING, allowNull: false },
    stats: { type: DataTypes.TEXT }
}, {
    tableName: 'teams',
    timestamps: false
});

export default Team;
