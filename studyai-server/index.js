const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState;
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({ status: states[state], db: 'studyai' });
});

// Routes
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/subjects',   require('./routes/subjects'));
app.use('/api/sessions',   require('./routes/sessions'));
app.use('/api/analysis',   require('./routes/analysis'));
app.use('/api/studylogs',  require('./routes/studylogs'));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const server = app.listen(process.env.PORT, () =>
      console.log(`Server running on http://localhost:${process.env.PORT}`)
    );
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${process.env.PORT} is in use. Change PORT in .env`);
        process.exit(1);
      }
    });
  })
  .catch(err => console.error('MongoDB error:', err));
