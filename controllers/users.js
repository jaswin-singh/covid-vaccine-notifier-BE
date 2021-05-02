// Import the Schema.
const User = require('../models/user');
const Pincode = require('../models/pincode');

// Importing modules.
const validator = require("validator");
const cron = require('node-cron');
const axios = require('axios');

// Signup Controller.
exports.registerUser = async (req, res) => {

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
  try {
    const userData = await User.findOne({
      phone_number: req.body.phone_number
    }).exec();
    if (userData) {
      return res.status(400).json({
        success: false,
        error: "Phone number already registered",
      });
    }
  } catch (e) {
    console.log(e);
  }

  try {
    // checking the pincode exist or not in pincode collection.
    const pincodeData = await Pincode.findOne({
      pincode: req.body.pincode
    }).exec();

    if (!pincodeData) {
      const pin = new Pincode({
        pincode: req.body.pincode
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

  // Crearing an object of User schema.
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
      error: "User not saved",
      er: err
    });

  }
};

exports.checkVaccineAvailabilty = (req, res) => {
  cron.schedule('30 * * * * *', async (req, res) => {
    try {
      let getAllPincode;
      var today = new Date();
      var dd = String(today.getDate()).padStart(2, '0');
      var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
      var yyyy = today.getFullYear();
      today = dd + '-' + mm + '-' + yyyy;
      try{
        getAllPincode = await Pincode.find({}).exec();
      }
      catch(e) {
        console.log(e);
      }      
      getAllPincode.forEach(async(element) => {
        // console.log();
        try {
          const checkAvailabilty = await axios.get('https://cdn-api.co-vin.in/api/v2/appointment/sessions/calendarByPin', {
        params: {
          date: today,
          pincode: element.pincode,
        }
      })
      if (checkAvailabilty) {
        console.log(checkAvailabilty.data);  
        }
        
      }
      catch (e) {
        console.log(element);
      }
      });

      
    } catch (err) {
      console.log(err);
    }

  }, {
    scheduled: true,
  });
}