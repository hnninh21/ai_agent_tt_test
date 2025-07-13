const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const planRoutes = require('./routes/plan');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Plan service DB connected'));

app.use('/', planRoutes);

const PORT = process.env.PORT || 6003;
app.listen(PORT, () => console.log(`Plan service running on port ${PORT}`));
