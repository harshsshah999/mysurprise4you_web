const { sequelize } = require('./config/database');
const { User, Booking, Slide } = require('./models');

async function cleanDatabase() {
  try {
    console.log('🧹 Cleaning database...');
    
    // Clear all data
    await Slide.destroy({ where: {}, force: true });
    await Booking.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
    
    console.log('✅ Database cleaned successfully');
    console.log('🎉 You can now create fresh bookings and slides');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning database:', error);
    process.exit(1);
  }
}

cleanDatabase();

