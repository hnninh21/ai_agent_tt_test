const express = require('express');
require('dotenv').config();

const emotionRoutes = require('./routes/emotion');

const app = express();
app.use(express.json());

app.use('/', emotionRoutes);

const PORT = process.env.PORT || 6005;
app.listen(PORT, () => console.log(`Emotion service running on port ${PORT}`));
