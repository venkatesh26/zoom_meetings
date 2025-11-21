
module.exports = (sequelize, DataTypes) => {
  const Subscription = sequelize.define('subscriptions', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id:{ type: DataTypes.INTEGER, allowNull: true },
    customer_id: { type: DataTypes.STRING, allowNull: true },
    customer_name: { type: DataTypes.STRING, allowNull: true },
    customer_email: { type: DataTypes.STRING, allowNull: true },
    plan_id: { type: DataTypes.STRING, allowNull: true },
    plan_name: { type: DataTypes.STRING, allowNull: true },
    subscription_id: { type: DataTypes.STRING, allowNull: true,unique: true },
    amount: { type: DataTypes.FLOAT, allowNull: true },
    status: { type: DataTypes.STRING,allowNull: false  },
    current_start:{ type: DataTypes.DATE , allowNull: true },
    current_end:{ type: DataTypes.DATE , allowNull: true },
    start_date:{ type: DataTypes.DATE , allowNull: true },
    end_date:{ type: DataTypes.DATE , allowNull: true },
    quantity:{ type: DataTypes.INTEGER , allowNull: true },
    paid_count:{ type: DataTypes.INTEGER , allowNull: true },
    remaining_count:{ type: DataTypes.INTEGER , allowNull: true },
    charge_at:{ type: DataTypes.DATE , allowNull: true }
  }, {
    tableName: 'subscriptions', createdAt: 'created_at', updatedAt: 'modified_at'
  });

 Subscription.associate = (models) => {
    Subscription.hasMany(models.payments, {
      foreignKey: 'subscription_id',
      sourceKey: 'subscription_id',
      as: 'payments'
    });

    Subscription.belongsTo(models.users, { foreignKey: 'user_id' });
    
  };

  return Subscription;
}

