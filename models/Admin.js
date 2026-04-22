const bcrypt = require('bcryptjs');
const { Admin } = require('./index');

Admin.addHook('beforeSave', async (admin) => {
  if (!admin.changed('password')) return;
  admin.password = await bcrypt.hash(admin.password, 10);
});

Admin.prototype.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = Admin;
