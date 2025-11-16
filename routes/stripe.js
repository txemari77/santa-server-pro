
const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY || '');
const { sendDonationEmail } = require('../utils/mailer');

router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount=500, currency='usd', item='donation', user='anonymous' } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount: parseInt(amount,10),
      currency,
      description: item,
      metadata: { user }
    });
    console.log('Stripe PaymentIntent created:', paymentIntent.id);
    return res.json({ ok:true, clientSecret: paymentIntent.client_secret, id: paymentIntent.id });
  } catch (err) {
    console.error('Stripe create-payment-intent error', err);
    return res.status(500).json({ ok:false, error: String(err) });
  }
});

router.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  let event;
  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      event = req.body;
    }
  } catch (err) {
    console.error('Stripe webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  console.log('Stripe webhook event type:', event.type || event);
  if (event.type === 'payment_intent.succeeded' || (event.type && event.type === 'payment_intent.succeeded')) {
    const pi = event.data ? event.data.object : event;
    sendDonationEmail({
      to: process.env.NOTIFY_EMAIL || 'info@santacinemagic.com',
      subject: '🎁 SantaCinemagic — ¡Nueva donación recibida!',
      text: `Stripe payment succeeded: ${pi.id} - amount: ${pi.amount || pi.amount_received}`
    }).catch(e=>console.warn('mail error', e));
  }
  res.status(200).send('received');
});

module.exports = router;
