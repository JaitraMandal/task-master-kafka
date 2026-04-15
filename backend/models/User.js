const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  _id: mongoose.SchemaTypes.ObjectId,
  username: String,
  password: String,
});

const User = mongoose.model('User', UserSchema);

module.exports = User;