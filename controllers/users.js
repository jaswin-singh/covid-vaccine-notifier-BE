// Import the Schema.
const User = require('../models/user');
const Pincode = require('../models/pincode');

// Importing modules.
const validator = require("validator");
const cron = require('node-cron');
const axios = require('axios');
const nodemailer = require("nodemailer");

// Signup Controller.
exports.registerUser = async (req, res) => {

  // Validating the pincode length.
  const pincode = validator.isLength(req.body.pincode, {
    min: 6,
    max: 6
  });

  // Validating the email address
  const email = validator.isEmail(req.body.email);

  let error = {};

  if (!pincode) {
    error = {
      ...error,
      pincode: "Enter a valid pincode"
    };
  }
  if (!email) {
    error = {
      ...error,
      email: "Enter a valid email"
    };
  }

  if (Object.keys(error).length !== 0) {
    return res.status(400).json({
      success: false,
      error
    });
  }

  // Checking if email provided is already registered.
  try {
    const userData = await User.findOne({
      email: req.body.email
    }).exec();
    if (userData) {
      return res.status(403).json({
        success: false,
        error: "Email already registered",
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
  cron.schedule('5 * * * * *', async (req, res) => {
    try {
      let getAllPincode;
      try{
        getAllPincode = await Pincode.find({}).exec();
      }
      catch(e) {
        console.log(e);
      }
      const promiseScheduler = getAllPincode.map((item) => fetchVaccineData(item.pincode));
      Promise.allSettled(promiseScheduler).then((res) =>  console.log(res) )
    } catch (err) {
      console.log(err);
    }

  }, {
    scheduled: true,
  });
}

const fetchVaccineData = async (pincode) => {
  console.log("VE"+pincode);
  const vaccineUrl =
    'https://cdn-api.co-vin.in/api/v2/appointment/sessions/calendarByPin';
  
  var today = new Date();
  var dd = String(today.getDate()).padStart(2, '0');
  var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
  var yyyy = today.getFullYear();
  today = dd + '-' + mm + '-' + yyyy;
  try {
    const checkAvailabilty = await axios.get(vaccineUrl, {
      params: {
        date: today,
        pincode: pincode,
      },
    });
    
    console.log(typeof(checkAvailabilty.status))
    if (checkAvailabilty.status == 200) {
      return processVaccineAvailability(checkAvailabilty.data,pincode);
      
    }
    
  } catch (error) {
    //put pincode in queue
    // console.log(pincode);
  }
};

const processVaccineAvailability =  (data,pincode) => {

  let availableCenters = [];
  data.centers.forEach((center) => {
    center.sessions.forEach((session) => {
      if (session.available_capacity == 0) {
        availableCenters.push({
          centerName: center.name,
          date: session.date,
          minAge: session.min_age_limit,
        })
      }
    })
  })
  console.log(availableCenters);
  if (availableCentres.length > 0) {
    const users = fetchUsers(pincode)
    console.log(users);
    return pushEmail(users,availableCenters);
  }
};

//find user by pincode
const fetchUsers = async (pincode) => {
  try {
    const user = await User.find({pincode: pincode}).exec();
    return user;
  }
  catch(e) {
    console.log(e);
  }
}

const pushEmail = (user, data) => {
  // check with pincode if user matches and age limit match then send email
}