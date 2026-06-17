const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { default: mongoose } = require("mongoose");

const User = require("../models/User");

function generateToken(userId) {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

exports.GetAllUsers = async(req, res) => { 
  try {
    const allUsers = await User.find().populate("projects");
    res.status(200).json(allUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 

exports.RegisterUser = async(req, res) => { 
  try {
    const { username, password } = req.body;

    const existingUser = await User.findOne({ username: username });
    if(existingUser)
      return res.status(409).json({ message: 'Username already taken.' });

    const hashedPassword = await bcrypt.hash(password, 8);

    const newUser = new User({
      _id: new mongoose.Types.ObjectId,
      username: username,
      password: hashedPassword,
      projects: [],
    });

    await newUser.save();

    const token = generateToken(newUser._id);

    res.status(201).json({ token: token, user: newUser});

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 

exports.LoginUser = async(req, res) => { 
  try {
    const { username, password } = req.body;

    const existingUser = await User.findOne({ username: username }).populate('projects');

    if(!existingUser)
      return res.status(401).json({ message: 'Invalid credentials.' });

    const doesPasswordMatch = await bcrypt.compare(password, existingUser.password);

    if(!doesPasswordMatch)
      return res.status(401).json({ message: 'Invalid credentials.' });

    const token = generateToken(existingUser._id);

    res.status(200).json({ token: token, user: existingUser});

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 