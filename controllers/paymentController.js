const Razorpay = require('razorpay');
/*const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});*/

const models = require('../models');

const crypto = require('crypto');
async function getRazorpayInstance() {
  const settings = await models.razorpay_settings.findOne({ order: [['id', 'DESC']] }); // latest settings
  if (!settings) throw new Error('Razorpay settings not found in DB');

  return new Razorpay({
    key_id: settings.RAZORPAY_KEY_ID,
    key_secret: settings.RAZORPAY_KEY_SECRET
  });
}


module.exports = {

  async create_subscription(req, res){
    try 
    {
      const { plan_id, customer, total_count = 12, customer_notify = 1, user_id } = req.body;

      console.log( req.body)

      const razorpay = await getRazorpayInstance();
     
      const existingUser = await models.users.findOne({ where: { email:customer.email } });

      if (existingUser && existingUser.razorpay_customer_id) {
          customer_id = existingUser.razorpay_customer_id
      }
      else {
        const razorpayCustomer = await razorpay.customers.create({
          name: customer.name,
          email: customer.email,
          contact: customer.contact
        });
        customer_id = razorpayCustomer.id;
      }

      // Update Users
      models.users.update(
          { razorpay_customer_id: customer_id },
          { where: { id: user_id } }
      );

      const payload = {
        plan_id,
        total_count,
        customer_notify,
        customer_id: customer_id,
      };

      const subscription = await razorpay.subscriptions.create(payload);

      const plan = await razorpay.plans.fetch(plan_id);
      let plan_name = ''
      if(plan.item.name){
        plan_name = plan.item.name
      }
      console.log('Plan details:', plan);
      console.log('Plan name:', plan.item.name);
      console.log(plan)

      const newSub = await models.subscriptions.create({
        user_id: user_id,
        subscription_id: subscription.id,
        customer_id:customer_id,
        customer_name:customer.name,
        customer_email:customer.email,
        plan_id:plan_id,
        plan_name: plan_name,
        status: subscription.status,
        current_start: subscription.current_start ? new Date(subscription.current_start * 1000) : null,
        current_end: subscription.current_end ? new Date(subscription.current_end * 1000) : null,
        start_date: subscription.start_at ? new Date(subscription.start_at * 1000) : null,
        end_date: subscription.end_at ? new Date(subscription.end_at * 1000) : null,
        quantity: subscription.quantity || 1,
        paid_count: subscription.paid_count || 0,
        amount:plan.item.amount,
        remaining_count: subscription.remaining_count || 0,
        charge_at: subscription.charge_at ? new Date(subscription.charge_at * 1000) : null
      });


      res.json({ status: true, subscription:subscription });
    } catch (err) {
      console.error('create-subscription err', err);
      res.status(200).json({ status: false, error: err.message });
    }
  },
  async verify_subscription(req, res){

    console.log(req.body);

    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature, amount, currency } = req.body;

    const razorpay = await getRazorpayInstance();
     

    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_payment_id + '|' + razorpay_subscription_id)
      .digest('hex');

    if (generated_signature === razorpay_signature) {
        // success: mark subscription active in DB
        models.subscriptions.update(
          { status: 'active', paid_count : 1 },
          { where: { subscription_id:razorpay_subscription_id } } // or by customer_id
        );

        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        const amount = payment.amount / 100; // Convert paise → INR
        const currency = payment.currency;
        const status = payment.status; // 'captured', 'authorized', etc.


         // ✅ 2. Insert into Payment table
         models.payments.create({
          payment_id: razorpay_payment_id,
          subscription_id: razorpay_subscription_id,
          amount: amount || 0,
          currency: currency || 'INR',
          status: status,
          paid_at: new Date(),
        });

        const planDetails = await models.subscriptions.findOne({ where: { subscription_id:razorpay_subscription_id  } });

        if (planDetails && planDetails.user_id) {
            let user_id = planDetails.user_id
            let subscription_plan_name = planDetails,plan_name;

            // Update Users
            models.users.update(
                { subscription: true ,subscription_plan: subscription_plan_name },
                { where: { id: user_id } }
            );
        }


      res.json({ status: true, message: 'Signature verified' });
    } else {
      res.status(400).json({ status: false, message: 'Invalid signature' });
    }
  },
  async webhook(req, res){
    try
    {
        const secret = process.env.WEBHOOK_SECRET;
        const signature = req.headers['x-razorpay-signature'];

        // Verify signature
        const computed = crypto.createHmac('sha256', secret)
                               .update(req.body)
                               .digest('hex');

        if (computed !== signature) {
          console.warn('⚠️ Webhook signature mismatch');
          return res.status(400).send('Invalid signature');
        }

        const payload = JSON.parse(req.body.toString());
        const event = payload.event;
        const data = payload.payload;

        console.log('🔔 Webhook Event:', event);

        try {
          switch (event) {
            case 'subscription.activated':
              await models.subscriptions.update(
                { status: 'active' },
                { where: { subscription_id: data.subscription.entity.id } }
              );
              break;

            case 'subscription.charged':
              await models.payments.create({
                subscription_id: data.subscription.entity.id,
                payment_id: data.payment.entity.id,
                amount: data.payment.entity.amount / 100,
                status: 'paid',
                paid_at: new Date(data.payment.entity.created_at * 1000),
              });
              
              models.subscriptions.increment(
                { paid_count: 1 },
                { where: { subscription_id: data.subscription.entity.id } }
              );

              break;

            case 'invoice.paid':
              await models.payments.create({
                invoice_id: data.invoice.entity.id,
                subscription_id: data.invoice.entity.subscription_id,
                amount: data.invoice.entity.amount_paid / 100,
                status: 'paid',
                paid_at: new Date(data.invoice.entity.paid_at * 1000),
              });
              models.subscriptions.increment(
                { paid_count: 1 },
                { where: { subscription_id: data.subscription.entity.id } }
              );
              break;

            case 'invoice.payment_failed':
              await models.subscriptions.update(
                { status: 'payment_failed' },
                { where: { subscription_id: data.invoice.entity.subscription_id } }
              );
              break;

            case 'subscription.cancelled':
              await models.subscriptions.update(
                { status: 'cancelled' },
                { where: { subscription_id: data.subscription.entity.id } }
              );
              break;

            default:
              console.log('Unhandled event:', event);
          }

          res.status(200).send('ok');
        } catch (err) {
          console.error('Webhook handler error:', err);
          res.status(500).send('error');
        }
    }
    catch(err){
          console.error('Webhook handler error:', err);
      res.status(500).send('error');
    }
  }
}