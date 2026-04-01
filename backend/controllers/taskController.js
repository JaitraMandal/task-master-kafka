const Task = require('../models/Task');
const User = require('../models/User'); 

exports.GetAllTasks = async (req, res) => {
  try {
    const allTasks = await Task.find().populate('user');
    res.status(200).json(allTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });   
  }
};