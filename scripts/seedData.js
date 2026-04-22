const dotenv = require('dotenv');
const Collector = require('../models/Collector');
const Household = require('../models/Household');
const Pickup = require('../models/Pickup');
const Report = require('../models/Report');
const { sequelize } = require('../models');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad'];
const neighbourhoods = ['Model Town', 'DHA', 'Gulberg', 'Johar Town', 'Bahria Town', 'Clifton', 'F-7', 'G-11'];
const wasteTypes = ['Plastic', 'Paper', 'Metal', 'Glass'];

async function seedData() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Connected to PostgreSQL');

    // Clear existing data
    await Report.destroy({ where: {}, truncate: true, cascade: true });
    await Pickup.destroy({ where: {}, truncate: true, cascade: true });
    await Household.destroy({ where: {}, truncate: true, cascade: true });
    await Collector.destroy({ where: {}, truncate: true, cascade: true });
    console.log('Cleared existing data');

    // Create collectors
    const collectors = [];
    for (let i = 1; i <= 20; i++) { // Increased from 15 to 20
      const collector = await Collector.create({
        name: `Collector ${i}`,
        email: `collector${i}@recycleright.pk`,
        phone: `+92300${1000000 + i}`,
        city: cities[Math.floor(Math.random() * cities.length)],
        status: ['Pending', 'Verified', 'Verified', 'Verified'][Math.floor(Math.random() * 4)],
        totalPickups: Math.floor(Math.random() * 100), // Increased max pickups
        currentLocation: {
          lat: 31.5204 + (Math.random() - 0.5) * 0.1,
          lng: 74.3587 + (Math.random() - 0.5) * 0.1
        },
        isActive: Math.random() > 0.3 // More active collectors (70% active)
      });
      collectors.push(collector);
    }
    console.log(`Created ${collectors.length} collectors`);

    // Create households
    const households = [];
    for (let i = 1; i <= 50; i++) { // Increased from 30 to 50
      const household = await Household.create({
        name: `Household ${i}`,
        email: `household${i}@example.com`,
        address: `${i} Street, ${neighbourhoods[Math.floor(Math.random() * neighbourhoods.length)]}`,
        neighbourhood: neighbourhoods[Math.floor(Math.random() * neighbourhoods.length)],
        city: cities[Math.floor(Math.random() * cities.length)],
        location: {
          lat: 31.5204 + (Math.random() - 0.5) * 0.1,
          lng: 74.3587 + (Math.random() - 0.5) * 0.1
        },
        greenPoints: Math.floor(Math.random() * 1000) // Increased max points
      });
      households.push(household);
    }
    console.log(`Created ${households.length} households`);

    // Create pickups (including today's pickups for dashboard)
    const pickups = [];
    
    // Create pickups for today (for dashboard stats)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 15; i++) { // 15 pickups today
      const collector = collectors[Math.floor(Math.random() * collectors.length)];
      const household = households[Math.floor(Math.random() * households.length)];
      
      const wasteTypesData = [];
      const numTypes = Math.floor(Math.random() * 3) + 1;
      let totalWeight = 0;
      
      for (let j = 0; j < numTypes; j++) {
        const weight = parseFloat((Math.random() * 15 + 5).toFixed(2)); // 5-20 kg
        totalWeight += weight;
        wasteTypesData.push({
          type: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
          weight
        });
      }

      const todayTime = new Date();
      todayTime.setHours(Math.floor(Math.random() * 12) + 8); // Between 8 AM and 8 PM

      const pickup = await Pickup.create({
        collectorId: collector.id,
        householdId: household.id,
        wasteTypes: wasteTypesData,
        totalWeight,
        status: 'Completed',
        location: household.location,
        completedAt: todayTime,
        createdAt: todayTime
      });
      pickups.push(pickup);
    }
    
    // Create historical pickups (last 30 days)
    for (let i = 0; i < 150; i++) { // Increased from 100 to 150
      const collector = collectors[Math.floor(Math.random() * collectors.length)];
      const household = households[Math.floor(Math.random() * households.length)];
      
      const wasteTypesData = [];
      const numTypes = Math.floor(Math.random() * 3) + 1;
      let totalWeight = 0;
      
      for (let j = 0; j < numTypes; j++) {
        const weight = parseFloat((Math.random() * 10 + 1).toFixed(2));
        totalWeight += weight;
        wasteTypesData.push({
          type: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
          weight
        });
      }

      const daysAgo = Math.floor(Math.random() * 30) + 1; // 1-30 days ago
      const completedAt = new Date();
      completedAt.setDate(completedAt.getDate() - daysAgo);

      const pickup = await Pickup.create({
        collectorId: collector.id,
        householdId: household.id,
        wasteTypes: wasteTypesData,
        totalWeight,
        status: 'Completed',
        location: household.location,
        completedAt,
        createdAt: completedAt
      });
      pickups.push(pickup);
    }
    console.log(`Created ${pickups.length} pickups (including ${15} today)`);

    // Create reports
    const reports = [];
    for (let i = 0; i < 20; i++) { // Increased from 10 to 20
      const household = households[Math.floor(Math.random() * households.length)];
      const report = await Report.create({
        householdId: household.id,
        type: ['Missed Pickup', 'Bin Issue', 'Other'][Math.floor(Math.random() * 3)],
        description: `Sample complaint description ${i + 1}. ${['Bin was not collected on scheduled day.', 'Bin is damaged and needs replacement.', 'Request for additional recycling bin.', 'Collector did not separate waste properly.'][Math.floor(Math.random() * 4)]}`,
        status: Math.random() > 0.6 ? 'Open' : 'Resolved', // 40% open, 60% resolved
        createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000) // Last 14 days
      });
      reports.push(report);
    }
    console.log(`Created ${reports.length} reports`);

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - ${collectors.length} collectors (${collectors.filter(c => c.isActive).length} active)`);
    console.log(`   - ${households.length} households`);
    console.log(`   - ${pickups.length} pickups (15 completed today)`);
    console.log(`   - ${reports.length} reports`);
    console.log('\n🎯 Your dashboard should now show live data!');
    
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    try { await sequelize.close(); } catch {}
    process.exit(1);
  }
}

seedData();
