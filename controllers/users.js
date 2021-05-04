// Import the Schema.
const User = require('../models/user');
const Pincode = require('../models/pincode');

// Importing modules.
const validator = require('validator');

// Signup Controller.
exports.registerUser = async (req, res) => {
  // Validating the pincode length.
  const pincode = validator.isLength(req.body.pincode, {
    min: 6,
    max: 6,
  });

  // Validating the email address
  const email = validator.isEmail(req.body.email);

  let error = {};

  if (!pincode) {
    error = {
      ...error,
      pincode: 'Enter a valid pincode',
    };
  }
  if (!email) {
    error = {
      ...error,
      email: 'Enter a valid email',
    };
  }

  if (Object.keys(error).length !== 0) {
    return res.status(400).json({
      success: false,
      error,
    });
  }

  // Checking if email provided is already registered.
  try {
    const userData = await User.findOne({
      email: req.body.email,
    }).exec();
    if (userData) {
      return res.status(403).json({
        success: false,
        error: 'Email already registered',
      });
    }
  } catch (e) {
    console.log(e);
  }

  try {
    // checking the pincode exist or not in pincode collection.
    const pincodeData = await Pincode.findOne({
      pincode: req.body.pincode,
    }).exec();

    if (!pincodeData) {
      const pin = new Pincode({
        pincode: req.body.pincode,
      });
      const pinSave = await pin.save();
      try {
        if (pinSave) {
          //pincode saved
        }
      } catch (err) {
        console.log(err);
      }
    }
  } catch (e) {
    console.log(e);
  }

  // Creating an object of User schema.
  const user = new User(req.body);
  try {
    const userSave = await user.save();
    if (userSave) {
      return res.status(200).json({
        success: true,
      });
    }
  } catch (err) {
    return res.status(400).json({
      error: 'User not saved',
      er: err,
    });
  }
};

//DeleteUser Controller
exports.deleteUser = async (req, res) => {
  try {
    const findUser = await User.findOneAndDelete({
      email: req.body.email,
    }).exec();
    if (!findUser) {
      return res.status(400).json({ status: false, errors: 'User not found' });
    }
    return res.status(200).json({ status: true });
  } catch (e) {
    console.log(e);
  }
};