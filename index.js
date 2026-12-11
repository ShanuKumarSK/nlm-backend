require('dotenv').config();
const express = require('express');
const { poolPromise } = require('./db');

const app = express();
app.set('trust proxy', 1);
const cors = require('cors');

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // origin nahi hota: Postman, mobile app, server-to-server -> allow
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

app.use(express.json({ limit: '2mb' }));

// Test route
app.get('/', (req, res) => res.send('API running'));

// Routes
app.use('/api/ddugky', require('./routes/ddugky'));
app.use('/api/pmayg-district', require('./routes/pmaygDistrict'));
app.use('/api/pmayg-village', require('./routes/pmaygVillage'));
app.use('/api/day-nrlm', require('./routes/dayNRLMRoutes'));

// Unknown route
app.use((req, res) => res.status(404).json({ success: false, error: 'Route not found' }));

// Global error handler (bad JSON body wagairah ke liye)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: status < 500 ? err.message : 'Internal server error',
  });
});

// Server tabhi start ho jab DB connect ho jaye
poolPromise.then(() => {
  app.listen(process.env.PORT, () =>
    console.log(`Server running on http://localhost:${process.env.PORT}`)
  );
});