const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const { sequelize } = require('./models');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = sequelize?.authenticated ? 'connected' : 'disconnected';
  res.json({
    status: 'ok',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/collectors', require('./routes/collectors'));
app.use('/api/pickups', require('./routes/pickups'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/rewards', require('./routes/rewards'));

// PostgreSQL Connection
console.log('🔄 Connecting to PostgreSQL...');
sequelize
  .authenticate()
  .then(async () => {
    sequelize.authenticated = true;
    console.log('✅ PostgreSQL connected successfully');
    await sequelize.sync();
  })
  .catch((err) => {
    sequelize.authenticated = false;
    console.error('❌ PostgreSQL connection error:', err.message);
    console.error('⚠️  Please check DATABASE_URL in server/.env');
  });

process.on('SIGINT', async () => {
  try {
    await sequelize.close();
  } finally {
    process.exit(0);
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 API available at http://localhost:${PORT}`);
  console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
});
