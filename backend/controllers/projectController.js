const { default: mongoose } = require("mongoose");
const Project = require("../models/Project");

exports.GetAllProjects = async (req, res) => {
  try {
    const allProjects = await Project.find();
    res.status(200).json(allProjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.AddProject= async (req, res) => {
  try {
    let newProject = req.body.newProject;     
    
    const newProjectToCreate = new Project({
      _id: new mongoose.Types.ObjectId(),
      projectName: newProject.projectName,     
      description: newProject.description,
      deadline: newProject.deadline,
    });

    await newProjectToCreate.save();    
    res.status(200).json(newProjectToCreate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.ModifyProject = async (req, res) => {
  try {
    let idToModify = new mongoose.Types.ObjectId(req.body.editedProject._id);
    let ProjectToMoidfy = req.body.editedProject;

    const modifiedProject = await Project.findByIdAndUpdate(
      idToModify,
      ProjectToMoidfy,
      { new: true },
    );

    if (!modifiedProject) res.status(404).json({ message: "Project not found!" });
    else {     
      res.status(200).json(modifiedProject);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.DeleteProjectByProjectId = async (req, res) => {
  try {
    let idTobeDeleted = new mongoose.Types.ObjectId(req.body.ProjectId);
    const projectToDelete = await Project.findById(idTobeDeleted);    
    if (projectToDelete == null) {
      return res.status(404).json(false);
    } else {
      await Project.deleteOne({ _id: idTobeDeleted }).then((deletedItem) => {      
        res.status(200).json(deletedItem != null);
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
