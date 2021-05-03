const mongoose = require('mongoose');

/*
 *  Defining the schema for pincode
 */
const pincodeSchema = new mongoose.Schema({
  pincode: {
    type: String,
    maxLength: 6,
    required: true,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Pincode', pincodeSchema);