
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('users', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: true },
    gender: { type: DataTypes.STRING },
    mobile_no: { type: DataTypes.STRING, allowNull: true     },
    landline_no: { type: DataTypes.STRING, allowNull: true },
    role_id: { type: DataTypes.INTEGER },
    subscription: { type: DataTypes.BOOLEAN, defaultValue: false },
    subscription_plan_name: { type: DataTypes.STRING, allowNull: true },
    subscription_plan_amount: { type: DataTypes.STRING, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_admin: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_login: { type: DataTypes.BOOLEAN, defaultValue: false },
    last_login: { type: DataTypes.DATE },
    token_expiry_hours: { type: DataTypes.STRING },
    forgot_pass_token: { type: DataTypes.STRING },
    forgot_pass_date: { type: DataTypes.DATE },
    forgot_pass_exp_timestamp: { type: DataTypes.STRING },
    password_update_date: { type: DataTypes.DATE },
    razorpay_customer_id:{ type: DataTypes.STRING },
    email_verify_token:{ type: DataTypes.STRING ,allowNull: true},
    email_verify_exp:{ type: DataTypes.BIGINT ,allowNull: true},
    is_email_verified:{ type: DataTypes.BOOLEAN ,defaultValue: false}

  }, {
    tableName: 'users'
  });

  return User;
}
