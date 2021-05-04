require('dotenv').config();

// Require modules.
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');

const app = express();

//cron
const {
  checkVaccineAvailability,
} = require('./controllers/vaccineAvailability');

//Imprting the routes
const userRoutes = require('./routes/user');

// DB connection.
mongoose
  .connect(process.env.DATABASE, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
  })
  .then(() => {
    // checkVaccineAvailability();
    console.log('DB CONNECTED');
  });

app.use(express.json());

// Routes.
app.use('/api', userRoutes);

// Port and starting server.
const port = process.env.PORT || 9000;
app.listen(port, '0.0.0.0', () => {
  console.log(`App is running at ${port}`);
});
