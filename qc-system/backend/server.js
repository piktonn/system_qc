const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes will be imported here
const authRoutes = require('./routes/auth');
const qcRoutes = require('./routes/qc');
const leakTestRoutes = require('./routes/leakTest');
const dashboardRoutes = require('./routes/dashboard');
const masterRoutes = require('./routes/master');

app.use('/api/auth', authRoutes);
app.use('/api/qc', qcRoutes);
app.use('/api/leak-tests', leakTestRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/master', masterRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
