const dotenv = require('dotenv');
const Admin = require('../models/Admin');
const { sequelize } = require('../models');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function createAdmin() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Connected to PostgreSQL');

    const existingAdmin = await Admin.findOne({ where: { email: 'admin@recycleright.pk' } });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      await sequelize.close();
      process.exit(0);
    }

    await Admin.create({
      email: 'admin@recycleright.pk',
      password: 'admin123',
      name: 'Admin User',
      role: 'admin'
    });

    console.log('Admin user created successfully');
    console.log('Email: admin@recycleright.pk');
    console.log('Password: admin123');
    console.log('⚠️  Please change the password after first login!');
    
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err);
    try { await sequelize.close(); } catch {}
    process.exit(1);
  }
}

createAdmin();
