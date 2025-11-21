module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define('payments', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    subscription_id: { type: DataTypes.STRING, allowNull: true },
    invoice_id: { type: DataTypes.STRING, allowNull: true },
    payment_id: { type: DataTypes.STRING, allowNull: true },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    paid_at: { type: DataTypes.DATE, allowNull: true }
  }, {
    tableName: 'payments',
    createdAt: 'created_at',
    updatedAt: 'modified_at'
  });

Payment.associate = (models) => {
    Payment.belongsTo(models.subscriptions, { foreignKey: 'subscription_id',  targetKey: 'subscription_id', // ✅ use subscription_id instead of id
 });
};

  return Payment;
};
