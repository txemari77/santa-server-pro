
const express = require('express');
const router = express.Router();
const paypal = require('@paypal/checkout-server-sdk');
const { sendDonationEmail } = require('../utils/mailer');

function environment() {
  const clientId = process.env.PAYPAL_CLIENT_ID || '';
  const clientSecret = process.env.PAYPAL_SECRET || '';
  return new paypal.core.SandboxEnvironment(clientId, clientSecret);
}
function client() { return new paypal.core.PayPalHttpClient(environment()); }

router.post('/create-order', async (req, res) => {
  try {
    const { amount='5.00', currency='USD', item='donation', user='anonymous' } = req.body;
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{ amount: { currency_code: currency, value: amount }, description: item }]
    });
    const response = await client().execute(request);
    console.log('PayPal order created:', response.result.id);
    return res.json({ ok: true, order: response.result });
  } catch (err) {
    console.error('PayPal create-order error', err);
    return res.status(500).json({ ok:false, error: String(err) });
  }
});

router.post('/capture-order', async (req, res) => {
  try {
    const { orderID } = req.body;
    const request = new paypal.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});
    const capture = await client().execute(request);
    console.log('PayPal capture:', capture.result.id);
    await sendDonationEmail({
      to: process.env.NOTIFY_EMAIL || 'info@santacinemagic.com',
      subject: '🎁 SantaCinemagic — ¡Nueva donación recibida!',
      text: `PayPal donation captured. OrderID: ${orderID}`
    }).catch(e=>console.warn('mail error', e));
    return res.json({ ok:true, capture: capture.result });
  } catch (err) {
    console.error('PayPal capture error', err);
    return res.status(500).json({ ok:false, error: String(err) });
  }
});

router.post('/webhook', (req, res) => {
  console.log('PayPal webhook received:', req.body);
  // In production: verify signature!
  res.status(200).send('OK');
});

module.exports = router;
