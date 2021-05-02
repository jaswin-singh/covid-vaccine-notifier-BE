// Import the Schema.
const User = require('../models/user');

// Importing the validator module.
const validator = require("validator");


// Signup Controller.
exports.registerUser = (req, res) => {

  // Validating the pincode length.
  const pincode = validator.isLength(req.body.pincode, {
    min: 6,
    max: 6
  });

  // Validating the phone number
  const phNumber = validator.isMobilePhone(req.body.phone_number, 'en-IN', {
    'strictMode': true
  });

  let error = {};

  if (!pincode) {
    error = {
      ...error,
      pincode: "Enter valid pincode"
    };
  }
  if (!phNumber) {
    error = {
      ...error,
      phNumber: "Enter valid phone number"
    };
  }

  if (Object.keys(error).length !== 0) {
    return res.status(400).json({
      success: false,
      error
    });
  }

  // Checking if phone number provided is already registered.
  User.findOne({
    phone_number: req.body.phone_number
  }, (err, user) => {

    if (user) {
      return res.status(400).json({
        success: false,
        error: "Phone number already registered",
      });
    }
  });

  // Crearing an object of User schema.
  const user = new User(req.body);
  user.save((err, succ) => {
    if (err) {
      return res.status(400).json({
        error: "User not saved",
        er: err
      });
    }
    res.json({
      success: true,
    });
  });
};