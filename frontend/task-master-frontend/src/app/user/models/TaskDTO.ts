import { TaskStateEnum } from '../constants/TaskStateEnum';
import { UserDTO } from './UserDTO';

export class TaskDTO {
  id: number;
  name: string;
  user: UserDTO;
  description: string;
  state: TaskStateEnum;
  deadline: Date;

  constructor(obj?: any) {
    obj = obj || {};
    this.id = obj?.id || -1;
    this.name = obj?.name || '';
    this.user = obj?.user || {};
    this.description = obj?.description || '';
    this.state = obj?.state || -1;
    this.deadline = obj?.deadline || null;
  }
}
