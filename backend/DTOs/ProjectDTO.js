class ProjectDTO {
  constructor(obj) {    
    this._id = obj?._id ?? - 1;
    this.projectName = obj?.projectName ?? "";
    this.description = obj?.description ?? "";
    this.deadline = obj?.deadline ?? new Date();  
  }
}

module.exports = ProjectDTO;
