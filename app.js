
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(bodyParser.json());
const paypalRoutes = require('./routes/paypal');
const stripeRoutes = require('./routes/stripe');
app.use('/api/paypal', paypalRoutes);
app.use('/api/stripe', stripeRoutes);
app.get('/', (req, res) => res.json({status: 'santa-server-pro running'}));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`santa-server-pro listening on ${PORT}`));
