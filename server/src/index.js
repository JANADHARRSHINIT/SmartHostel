require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Initialize DB
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // React Vite client port
  credentials: true
}));
app.use(express.json());

// Routes Mount
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/mess', require('./routes/messRoutes'));
app.use('/api/visitors', require('./routes/visitorRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Basic health check endpoint
app.get('/', (req, res) => {
  res.send('Smart PG/Hostel Management API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: err.message || 'An internal server error occurred',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
