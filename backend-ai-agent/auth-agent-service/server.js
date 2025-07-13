const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
require('dotenv').config();

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('Auth DB connected'));

app.use('/', authRoutes);

const PORT = process.env.PORT || 6001;
app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));
