
module.exports = (sequelize, DataTypes) => {
  const Plan = sequelize.define('plans', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    variants: {
      type: DataTypes.JSONB, 
      allowNull: false,
      defaultValue: []
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active'
    }
  }, {
    tableName: 'plans',
    createdAt: 'created_at',
    updatedAt: 'modified_at'
  });

  return Plan;
}