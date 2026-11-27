require('dotenv').config();
const { sequelize } = require('./src/models');
const migration = require('./migrations/add-manual-order-fields');

async function runMigration() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    
    await migration.up(sequelize.getQueryInterface(), sequelize.Sequelize);
    console.log('✅ Migration completed successfully');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

runMigration();