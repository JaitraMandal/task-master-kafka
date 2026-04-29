class MailInfoDTO {
  constructor(obj) {   
    this.firstName = obj?.firstName ?? "";
    this.lastName = obj?.lastName ?? "";
    this.email = obj?.email ?? "";
    this.description = obj?.description ?? "";
  }
}

module.exports = MailInfoDTO;
