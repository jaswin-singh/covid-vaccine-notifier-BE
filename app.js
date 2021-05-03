// Require modules.
const mongoose = require('mongoose');
const express = require('express');
require('dotenv').config();
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
// const {
//   checkVaccineAvailabilty,
// } = require('./controllers/users')

//Imprting the routes
const userRoutes = require('./routes/user');

// DB connection.
mongoose.connect(process.env.DATABASE, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useCreateIndex: true
}).then(() => {
  console.log('DB CONNECTED');
})

app.use(express.json()) ;

// Routes.
app.use('/api',userRoutes);



// Port and starting server.
const port = process.env.PORT || 9000;
app.listen(port,"0.0.0.0", () => {
  // checkVaccineAvailabilty();
  console.log(`App is running at ${port}`);
})