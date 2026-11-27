require('dotenv').config();
const { sequelize } = require('./src/models');

async function runMigration() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    
    // Add enum values
    const values = ['cash on delivery', 'card', 'online', 'upi'];
    for (const val of values) {
      try {
        await sequelize.query(`ALTER TYPE "enum_Orders_paymentMethod" ADD VALUE '${val}'`);
        console.log(`✅ Added enum value: ${val}`);
      } catch (e) {
        console.log(`⚠️ Enum value already exists or error: ${val}`);
      }
    }
    
    console.log('✅ Migration completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

runMigration();