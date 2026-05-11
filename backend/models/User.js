const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  _id: mongoose.SchemaTypes.ObjectId,
  username: String,
  password: String,  
  projects: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',      
    },
  ]
});

const User = mongoose.model('User', UserSchema);

module.exports = User;