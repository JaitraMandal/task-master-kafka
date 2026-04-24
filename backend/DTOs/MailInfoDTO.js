class MailInfoDTO {
  constructor(obj) {
    this.obj = obj ?? null;
    this.firstName = obj?.firstName ?? "";
    this.lastName = obj?.lastName ?? "";;
    this.email = obj?.email ?? "";;
    this.description = obj?.description ?? "";;
  }
}

module.exports = MailInfoDTO;
