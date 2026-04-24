export class MailInfoDTO {
  firstName: string;
  lastName: string;
  email: string;
  description: string;
  
  constructor(obj?: any) {
    obj = obj || {};    
    this.firstName = obj?.firstName || "";
    this.lastName = obj?.lastName || "";
    this.email = obj?.email || "";
    this.description = obj?.description || "";
  }
}
