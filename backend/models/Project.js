const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  _id: mongoose.SchemaTypes.ObjectId,
  projectName: String,
  description: String,
  deadline: Date,
});

const Project = mongoose.model('Project', ProjectSchema);

module.exports = Project;