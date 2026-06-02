import { TaskStateEnum } from '../constants/TaskStateEnum';
import { UserDTO } from './UserDTO';

export class ProjectDTO {
  _id: number;
  projectName: string; 
  description: string; 
  deadline: Date;
  color?: string;

  constructor(obj?: any) {
    obj = obj || {};
    this._id = obj?._id || undefined;
    this.projectName = obj?.projectName || '';  
    this.description = obj?.description || '';
    this.deadline = obj?.deadline ? new Date(obj.deadline) : new Date();
  }
}
