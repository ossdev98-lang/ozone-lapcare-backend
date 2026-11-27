const { sequelize } = require('./src/models');
async function check() {
  const [results] = await sequelize.query("SELECT enumlabel FROM pg_enum WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_Orders_paymentMethod')");
  console.log('paymentMethod enum values:', results.map(r => r.enumlabel).join(', '));
  await sequelize.close();
}
check().catch(console.error);