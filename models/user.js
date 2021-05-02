const mongoose = require('mongoose');

/*
 *  Defining the schema for user
 */
const userSchema = new mongoose.Schema({
  pincode: {
    type: String,
    required: true,
    maxLength: 6,
  },

  phone_number: {
    type: String,
    required: true,
    maxLength: 13,
    unique: true
  },

  status: {
    type: Number,
    default: 0,
  },

  age: {
    type: Array,
    default: ['18', '45'],
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);