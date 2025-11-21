require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const bodyParser = require('body-parser');



const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.get('/echo', (req, res) => res.json({ ok: true, time: new Date() }));



const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');
const paymentRouter = require('./routes/payment');
const customerRouter = require('./routes/customer');

app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/api', paymentRouter);
app.use('/customers', customerRouter);

const PORT = process.env.PORT || 3000;

async function start(){
  try {

    const { sequelize } = require('./config/db');
    await sequelize.authenticate();
    console.log('DB connection OK');
    // Sync models - in production use migrations
    //await sequelize.sync({ alter: true });
    app.listen(PORT, ()=> console.log(`Server running on http://localhost:${PORT}`));
  } catch(err){
    console.error('Startup error', err);
    process.exit(1);
  }
}
const Models = require('./models/index');
start();
