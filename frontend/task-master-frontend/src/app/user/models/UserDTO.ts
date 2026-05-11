import { ProjectDTO } from './ProjectDTO';

export class UserDTO {
  _id: number;
  username: string; 
  password: string;
  projects: ProjectDTO[];
  
  constructor(obj?: any) {
    obj = obj || {};
    this._id = obj?._id || -1;
    this.username = obj?.username || "";
    this.password = obj?.password || "";
    this.projects = obj?.projects?.map((project: any) => new ProjectDTO(project)) ?? [];
  }
}
