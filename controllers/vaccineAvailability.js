// Importing modules.
const cron = require('node-cron');
const axios = require('axios');
const nodemailer = require('nodemailer');

const User = require('../models/user');
const Pincode = require('../models/pincode');
const { emailTemplate } = require('../utils/emailTemplate');

exports.checkVaccineAvailability = () => {
  cron.schedule(
    '10 * * * * *',
    async (req, res) => {
      try {
        let getAllPincode;
        try {
          getAllPincode = await Pincode.find({}).exec();
        } catch (e) {
          console.log(e);
        }
        const promiseScheduler = getAllPincode.map((item) =>
          fetchVaccineData(item.pincode)
        );
        Promise.allSettled(promiseScheduler).then((res) => console.log(res));
      } catch (err) {
        console.log(err);
      }
    },
    {
      scheduled: true,
    }
  );
};

const fetchVaccineData = async (pincode) => {
  const vaccineUrl =
    'https://cdn-api.co-vin.in/api/v2/appointment/sessions/public/calendarByPin';
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent':
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.128 Safari/537.36',
    // accept:
    //   'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
    // 'accept-encoding': 'gzip, deflate, br',
    'Accept-Language': 'en-US,en;q=0.9',
  };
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
      headers,
    });
    console.log(checkAvailabilty);
    if (checkAvailabilty.status == 200) {
      return processVaccineAvailability(checkAvailabilty.data, pincode);
    }
  } catch (error) {
    //put pincode in queue
    // console.log(error);
  }
};

const processVaccineAvailability = (data, pincode) => {
  let availableCenters = [];
  data.centers.forEach((center) => {
    center.sessions.forEach((session) => {
      if (session.available_capacity > 0) {
        availableCenters.push({
          centerName: center.name,
          date: session.date,
          minAge: session.min_age_limit,
          slot: session.available_capacity,
          pincode: center.pincode,
        });
      }
    });
  });
  if (availableCenters.length > 0) {
    fetchUsers(pincode).then((res) => filterUsers(res, availableCenters));
  }
};

//find user by pincode
const fetchUsers = async (pincode) => {
  try {
    const user = await User.find({
      pincode: pincode,
    }).exec();
    return user;
  } catch (e) {
    console.log(e);
  }
};

const filterUsers = (users, data) => {
  const filteredUserData = [];

  users.forEach((user) => {
    if (user.age.length === 1) {
      const singleAgeData = data.filter(
        (item) => item.minAge === Number(user.age)
      );
      if (singleAgeData.length > 0) {
        filteredUserData.push({
          userEmail: user.email,
          vaccineData: singleAgeData,
        });
      }
    } else {
      filteredUserData.push({
        userEmail: user.email,
        vaccineData: data,
      });
    }
  });
  //FIXME:
  if (filteredUserData.length > 0) {
    return pushEmail(filteredUserData);
  }
};

const pushEmail = (data) => {
  console.log(data);
  let transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.name,
      pass: process.env.pass,
    },
  });
  data.forEach(async (element) => {
    let emailBody = [];
    element.vaccineData.forEach((element) => {
      emailBody.push(`
        <p>Centre name: ${element.centerName}</p>
        <p>Available Capacity: ${element.slot}</p>
        <p>Date: ${element.date}</p>
        <p>Age Limit: ${element.minAge}</p>
        <p>Pincode : ${element.pincode}</p>
        <br>
      `);
    });
    try {
      let info = await transporter.sendMail({
        from: 'asitprksh@gmail.com',
        to: element.userEmail,
        // to: 'asit.prakash@innoraft.com',
        subject: 'Vaccine slot available in your area.',
        html: emailTemplate(element.userEmail, emailBody),
      });
      console.log(info);
    } catch (error) {
      console.log(error);
    }
  });
};
