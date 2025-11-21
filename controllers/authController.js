const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const mailer = require('../utils/mailer');
const models = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const { Op } = require('sequelize');


module.exports = {
  async details(req, res){

      const settings = await models.razorpay_settings.findOne({ order: [['id', 'DESC']] }); // latest settings
      if (!settings ) throw new Error('Razorpay settings not found in DB');

      return res.json({
        status: true,
        GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
        RAZORPAY_KEY_ID: settings.RAZORPAY_KEY_ID
      });
  },
  async register(req, res){
    try {
      const { name, password, mobile_no, email } = req.body;
      if(!email || !password || !mobile_no) return res.status(200).json({ status:false, message: 'Missing required'});

      const existing = await models.users.findOne({ where: { email }});
      if(existing) return res.status(200).json({ status: false, message: 'Email Already exists' });

      const mobile_no_exist = await models.users.findOne({ where: { mobile_no }});
      if(mobile_no_exist) return res.status(200).json({ status: false, message: 'Mobile Number Already exists' });

      // Generate email verification token
      const emailToken = crypto.randomBytes(20).toString("hex");
      const expires = Date.now() + 10000 * 60 * 60; // 10 hour

      const hashed = await bcrypt.hash(password, 10);
      const user = await models.users.create({  
          name, 
          password: hashed, 
          mobile_no, 
          email, 
          is_active: true, 
          role_id:2 ,
          is_email_verified: false,
          email_verify_token: emailToken,
          email_verify_exp: expires,
      });

      // Create verification URL
      const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${emailToken}`;

      let to_email = 'damovenkatesh@gmail.com';//user.email ; 

      // Send verification email
      let mail_status = await mailer.sendMail({
        to: to_email,
        subject: "Verify Your Email",
        template: "verify_email", // your email template
        context: {
          name: user.name,
          verification_link: verifyUrl
        }
      });
      console.log(mail_status);
      

      return res.json({
        status: true,
        message: "Registration successful. Please check your email for verification link.",
        user_id: user.id,
        email: user.email
      });

    } catch(err){
      console.error(err);
      res.status(200).json({status: false, message: error.message });
    }
  },
  async login(req, res){
    try {
      const { email, password } = req.body;
      if(!email || !password) return res.status(200).json({status: false,  message: 'Missing' });

      const user = await models.users.findOne({ where: {is_email_verified:true, is_active:true, email:email, role_id: { [Op.ne]: 1 }  }});
      if(!user) return res.status(200).json({ status: false, message: 'Invalid Email/Password' });

      const ok = await bcrypt.compare(password, user.password);
      if(!ok) return res.status(200).json({ status: false, message: 'Invalid Email/Password' });

      const token = jwt.sign({ id: user.id, is_admin: user.is_admin }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      user.is_login = true; user.last_login = new Date(); await user.save();
      let role_name = 'customer';
      if(user.role_id==1){
        role_name = 'super admin';
      }
      res.json({ 
        status: true, 
        subscription_plan_name:user.subscription_plan_name, 
        subscription_plan_amount:user.subscription_plan_amount, 
        subscription:user.subscription, 
        token:token, 
        user_id:user.id, 
        name:user.name, 
        role_id:user.role_id, 
        role_name:role_name 
      });
    } catch(err){
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;
      if (!token) return res.status(200).json({ status: false, message: "Missing token" });

      const user = await models.users.findOne({
        where: { email_verify_token: token }
      });

      if (!user) return res.status(200).json({ status: false, message: "Invalid token" });

      if (Date.now() > user.email_verify_exp)
        return res.status(200).json({ status: false, message: "Token expired" });

      user.is_email_verified = true;
      user.email_verify_token = null;
      user.email_verify_exp = null;
      await user.save();

      return res.json({ status: true, message: "Email verified successfully" });

    } catch (err) {
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async admin_login(req, res){
    try {
      const { email, password } = req.body;
      if(!email || !password) return res.status(200).json({status: false,  message: 'Missing' });

      const user = await models.users.findOne({ where: { email:email, role_id:1  }});
      if(!user) return res.status(200).json({ status: false, message: 'Invalid Email/Password' });

      const ok = await bcrypt.compare(password, user.password);
      if(!ok) return res.status(200).json({ status: false, message: 'Invalid Email/Password' });

      const token = jwt.sign({ id: user.id, is_admin: true }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
      user.is_login = true; user.last_login = new Date(); await user.save();
      let role_name = 'customer';
      if(user.role_id==1){
        role_name = 'super admin';
      }
      res.json({ 
        status: true, 
        subscription_plan_name:user.subscription_plan_name, 
        subscription_plan_amount:user.subscription_plan_amount, 
        subscription:user.subscription, 
        token:token, 
        user_id:user.id, 
        name:user.name, 
        role_id:user.role_id, 
        role_name:role_name 
      });
    } catch(err){
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async googleLogin(req, res) {

    const { OAuth2Client } = require('google-auth-library');
    const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    try {
      const { token } = req.body;
      if (!token)
        return res.status(200).json({ status: false, message: "Missing Google token" });

      // 1️⃣ Verify token with Google
      const ticket = await googleClient.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      const email = payload.email;
      const name = payload.name;
      const picture = payload.picture;
      const googleId = payload.sub;

      // 2️⃣ Check if user already exists
      let user = await models.users.findOne({ where: { email } });

      // 3️⃣ If not registered → create user automatically
      if (!user) {
        user = await models.users.create({
          name,
          email,
          mobile_no: null,
          password: null,
          google_id: googleId,
          is_active: true,
          is_login: true,
          role_id: 2, // default user role
          last_login: new Date(),
        });
      } else {
        // Update login info
        user.is_login = true;
        user.last_login = new Date();
        await user.save();
      }

      // 4️⃣ Create JWT token
      const jwtToken = jwt.sign(
        { id: user.id, is_admin: user.is_admin },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      let role_name = "customer";
      if (user.role_id == 1) {
        role_name = "super admin";
      }

      // 5️⃣ Return same structure like normal login
      return res.json({
        status: true,
        subscription_plan_name: user.subscription_plan_name,
        subscription_plan_amount: user.subscription_plan_amount,
        subscription: user.subscription,
        token: jwtToken,
        user_id: user.id,
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        role_name: role_name
      });

    } catch (err) {
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async forgotPassword(req, res){
    try {
      const { email } = req.body;
      if(!email) return res.status(200).json({ status: false,  message: 'Missing email' });
      const user = await models.users.findOne({ where: { email }});
      if(!user) return res.status(200).json({ status: false, message: 'No user' });

      const token = crypto.randomBytes(20).toString('hex');
      user.forgot_pass_token = token;
      user.forgot_pass_date = new Date();
      user.forgot_pass_exp_timestamp = (Date.now() + 1000 * 60 * 60).toString(); // 1 hour
      await user.save();

      let to_email = user.email;

      to_email = 'damovenkatesh@gmail.com';

      // send email
      await mailer.sendMail({
        to: to_email,
        subject: 'Password Reset Notification',
        template: 'forgot',
        context: { name: user.first_name || user.email, token }
      });

      res.json({ status: true, message: 'Email Send Successfully' });
    } catch(err){
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async resetPassword(req, res){
    try {
      const { token, password, confirm_password } = req.body;
      if(!token || !password || !confirm_password) return res.status(200).json({ status: false, message: 'Token Missing' });
      if(password !== confirm_password) return res.status(200).json({ status: false, message: 'passwords not match' });

      const user = await models.users.findOne({ where: { forgot_pass_token: token }});
      if(!user) return res.status(200).json({status: false, message: 'Invalid token' });

      const expiry = parseInt(user.forgot_pass_exp_timestamp || '0', 10);
      if(Date.now() > expiry) return res.status(400).json({ status: false, message: 'Token expired' });

      user.password = await bcrypt.hash(password, 10);
      user.forgot_pass_token = null;
      user.forgot_pass_exp_timestamp = null;
      user.password_update_date = new Date();
      await user.save();

      res.json({ status: true, message: 'Password Reset Successfully' });
    } catch(err){
      console.error(err);
      res.status(200).json({ status: false, message: err.message });
    }
  },
  async planList(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await models.plans.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing videos:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  }
};
