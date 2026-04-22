const { Sequelize, DataTypes, Op } = require('sequelize');
const path = require('path');

// Load `server/.env` if not already loaded (scripts sometimes import models before dotenv).
if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL && !process.env.PG_CONNECTION_STRING) {
  // eslint-disable-next-line global-require
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
}

const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.PG_CONNECTION_STRING;

if (!DATABASE_URL) {
  // Keep the error message clear so setup is obvious.
  throw new Error(
    'Missing DATABASE_URL. Set DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DBNAME in server/.env'
  );
}

const sequelize = new Sequelize(DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
});

const Admin = sequelize.define(
  'Admin',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: { type: DataTypes.STRING, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM('admin', 'super_admin'),
      allowNull: false,
      defaultValue: 'admin',
    },
  },
  {
    tableName: 'admins',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false,
  }
);

const Collector = sequelize.define(
  'Collector',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    status: {
      type: DataTypes.ENUM('Pending', 'Verified', 'Suspended'),
      allowNull: false,
      defaultValue: 'Pending',
    },
    totalPickups: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    currentLocation: { type: DataTypes.JSONB, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    tableName: 'collectors',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false,
  }
);

const Household = sequelize.define(
  'Household',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    address: { type: DataTypes.STRING, allowNull: false },
    neighbourhood: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    location: { type: DataTypes.JSONB, allowNull: true },
    greenPoints: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    tableName: 'households',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false,
  }
);

const Pickup = sequelize.define(
  'Pickup',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    collectorId: { type: DataTypes.INTEGER, allowNull: false },
    householdId: { type: DataTypes.INTEGER, allowNull: false },
    wasteTypes: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    totalWeight: { type: DataTypes.FLOAT, allowNull: false },
    status: {
      type: DataTypes.ENUM('Scheduled', 'In Progress', 'Completed', 'Cancelled'),
      allowNull: false,
      defaultValue: 'Scheduled',
    },
    location: { type: DataTypes.JSONB, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'pickups',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false,
  }
);

const Report = sequelize.define(
  'Report',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    householdId: { type: DataTypes.INTEGER, allowNull: false },
    type: {
      type: DataTypes.ENUM('Missed Pickup', 'Bin Issue', 'Other'),
      allowNull: false,
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    photo: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('Open', 'Resolved'),
      allowNull: false,
      defaultValue: 'Open',
    },
    resolvedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'reports',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: false,
  }
);

const RewardConfig = sequelize.define(
  'RewardConfig',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    wasteType: {
      type: DataTypes.ENUM('Plastic', 'Paper', 'Metal', 'Glass'),
      allowNull: false,
      unique: true,
    },
    pointsPerKg: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 10 },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
  },
  {
    tableName: 'reward_configs',
    timestamps: false,
  }
);

function addMongoIdAlias(model) {
  const baseToJSON = model.prototype.toJSON;
  // eslint-disable-next-line no-param-reassign
  model.prototype.toJSON = function toJSON() {
    const json = baseToJSON.call(this);
    if (json && json.id !== undefined && json._id === undefined) {
      json._id = json.id;
    }
    return json;
  };
}

[
  Admin,
  Collector,
  Household,
  Pickup,
  Report,
  RewardConfig,
].forEach(addMongoIdAlias);

// Associations
Pickup.belongsTo(Collector, { foreignKey: 'collectorId' });
Pickup.belongsTo(Household, { foreignKey: 'householdId' });
Collector.hasMany(Pickup, { foreignKey: 'collectorId' });
Household.hasMany(Pickup, { foreignKey: 'householdId' });

Report.belongsTo(Household, { foreignKey: 'householdId', as: 'household' });
Household.hasMany(Report, { foreignKey: 'householdId' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  Op,
  Admin,
  Collector,
  Household,
  Pickup,
  Report,
  RewardConfig,
};

