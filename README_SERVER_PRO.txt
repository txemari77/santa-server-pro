
santa-server-pro - PayPal & Stripe (sandbox) starter
==================================================

Contents:
- app.js
- routes/paypal.js  (PayPal order creation + capture + webhook placeholder)
- routes/stripe.js  (Stripe payment intent + webhook example)
- utils/mailer.js   (Nodemailer example that sends to info@santacinemagic.com)
- .env.example      (fill keys here or in Render environment variables)
- package.json

Quick local test:
1. Copy .env.example -> .env and fill sandbox/test keys.
2. npm install
3. npm start
4. Use Postman or your frontend to call endpoints:
   - POST /api/paypal/create-order  { amount:"5.00", currency:"USD", item:"donation", user:"player1" }
   - POST /api/paypal/capture-order { orderID:"<order id>" }
   - POST /api/stripe/create-payment-intent { amount:500, currency:"usd", item:"donation", user:"player1" }
   - POST /api/stripe/webhook  (set this webhook URL in Stripe dashboard)
Deploy to Render:
- Create new Web Service, connect to GitHub or drag & drop this folder.
- Build: npm install
- Start: npm start
- Add environment variables in Render dashboard (use .env.example values)
Security notes:
- Verify PayPal webhook signatures in production.
- Verify Stripe webhook signatures using STRIPE_WEBHOOK_SECRET.
- Never store secret keys in client-side code.
