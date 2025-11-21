

module.exports = (sequelize, DataTypes) => {
const Role = sequelize.define('roles', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_admin: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_super_admin: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'roles' });

return Role;
}
