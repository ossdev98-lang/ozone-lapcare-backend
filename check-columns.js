const { sequelize } = require('./src/models');
async function check() {
  const [results] = await sequelize.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'Orders'");
  console.log(results.map(r => r.column_name).join(', '));
  await sequelize.close();
}
check().catch(console.error);