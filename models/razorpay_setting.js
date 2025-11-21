module.exports = (sequelize, DataTypes) => {
  
  const RazorpaySetting = sequelize.define('razorpay_settings', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    RAZORPAY_KEY_ID: { type: DataTypes.STRING, allowNull: false },
    RAZORPAY_KEY_SECRET: { type: DataTypes.STRING, allowNull: false },
    WEBHOOK_SECRET: { type: DataTypes.STRING, allowNull: false },
  }, { tableName: 'razorpay_settings', createdAt: 'created_at', updatedAt: 'modified_at' });

  return RazorpaySetting;

}