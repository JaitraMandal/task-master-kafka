const Task = require('../models/Task');

exports.GetAllTasks = async(req, res) => { 
 try{   
    const allTasks = await Task.find().populate('user');    
    res.status(200).json(allTasks);
  }
  catch (error){
    res.status(500).json({ message: error.message});
    
  }
}





// exports.RegisterUser = async(req, res) => { 
//   console.log(req + "_ " + res);
// }; 

// exports.LoginUser = async(req, res) => { 
//   console.log(req + "_ " + res);
// }; 