const mongoose = require('mongoose');

const userSchema = mongoose.Schema(
  {},
  {
    strict: false
  }
);

const User = mongoose.model('description', userSchema);

module.exports = User;
