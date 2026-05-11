const User = require("../models/User");

exports.GetAllUsers = async(req, res) => { 
  try {
    const allUsers = await User.find().populate("projects");
    res.status(200).json(allUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 

exports.RegisterUser = async(req, res) => { 
  console.log(req + "_ " + res);
}; 

exports.LoginUser = async(req, res) => { 
  console.log(req + "_ " + res);
}; 