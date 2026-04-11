import { TaskStateEnum } from '../constants/TaskStateEnum';
import { UserDTO } from './UserDTO';

export class TaskDTO {
  _id: number;
  name: string;
  user: UserDTO;
  description: string;
  state: TaskStateEnum;
  deadline: string;

  constructor(obj?: any) {
    obj = obj || {};
    this._id = obj?._id || -1;
    this.name = obj?.name || '';
    this.user = new UserDTO(obj?.user) || {};
    this.description = obj?.description || '';
    this.state = obj?.state || -1;
    this.deadline =
      new Date(obj?.deadline).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }) || 'Invalid Date!';
  }
}
