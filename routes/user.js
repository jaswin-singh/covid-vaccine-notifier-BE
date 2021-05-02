const express = require('express');
const router = express.Router();

// Importing method from controllers.
const {
  registerUser,
} = require('../controllers/users')

// Regiser the user.
router.post('/register', registerUser);

// Exporting the router.
module.exports = router;