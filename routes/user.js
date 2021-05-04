const express = require('express');
const router = express.Router();

// Importing method from controllers.
const {
  registerUser,
  deleteUser,
  
} = require('../controllers/users')

// Regiser the user.
router.post('/register', registerUser);

// router.param('mailId', getUserByMailId);
router.post('/optout', deleteUser);

// Exporting the router.
module.exports = router;