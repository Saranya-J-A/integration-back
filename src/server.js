require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db.js');
const authRoutes = require('./routes/authRoutes.js');
const customerRoutes = require('./routes/customerRoutes.js');
const errorHandler = require('./middleware/errorHandler.js');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crm_db';

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// connect DB
connectDB(MONGODB_URI);

// routes
app.get('/', (req, res) => res.send('CRM API is running'));
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);

// error handler (should be after routes)
app.use(errorHandler);

// start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
