import { DataTypes } from 'sequelize';
import sequelize from './index.js';
import Team from './Team.js';

const Event = sequelize.define('Event', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    league: { type: DataTypes.STRING, allowNull: false },
    team_a: { type: DataTypes.BIGINT, references: { model: Team, key: 'id' } },
    team_b: { type: DataTypes.BIGINT, references: { model: Team, key: 'id' } },
    start_date: { type: DataTypes.DATE },
    status: { type: DataTypes.ENUM('UPCOMING', 'LIVE', 'FINISHED') },
    result: { type: DataTypes.ENUM('TEAM_A_WIN', 'TEAM_B_WIN', 'DRAW') },
    odds_team_a_win: { type: DataTypes.DECIMAL(10,2) },
    odds_team_b_win: { type: DataTypes.DECIMAL(10,2) },
    odds_draw: { type: DataTypes.DECIMAL(10,2) }
}, {
    tableName: 'events',
    timestamps: false
});

export default Event;
