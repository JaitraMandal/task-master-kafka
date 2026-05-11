import { TaskStateEnum } from '../constants/TaskStateEnum';
import { ProjectDTO } from './ProjectDTO';
import { UserDTO } from './UserDTO';

export class TaskDTO {
  _id: number;
  name: string;
  user: UserDTO;
  project: ProjectDTO;
  description: string;
  state: TaskStateEnum;
  deadline: Date;

  constructor(obj?: any) {
    obj = obj || {};
    this._id = obj?._id || undefined;
    this.name = obj?.name || '';
    this.user = new UserDTO(obj?.user) || {};
    this.project = new ProjectDTO(obj?.project) || {};
    this.description = obj?.description || '';
    this.state = obj?.state || TaskStateEnum.None;
    this.deadline = obj?.deadline ? new Date(obj.deadline) : new Date();
  }
}
