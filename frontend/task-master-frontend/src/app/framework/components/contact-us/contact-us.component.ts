import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { MailInfoDTO } from '../../../user/models/MailInfoDTO';
import { MailService } from '../../services/mail.service';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [MatCardModule, ReactiveFormsModule, RouterModule, MatButtonModule],
  providers: [MailService],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css',
})
export class ContactUsComponent {
  public contactForm = new FormGroup({
    firstName: new FormControl(''),
    lastName: new FormControl(''),
    email: new FormControl(''),
    description: new FormControl(''),
  });

  public mailInfo: MailInfoDTO = new MailInfoDTO();

  constructor(private mailService: MailService) {}

  public onClickSubmit(): void {
    this.mailInfo = new MailInfoDTO(this.contactForm.value);
    this.mailService.sendMessage(this.mailInfo).subscribe((res: any) => {
      this.contactForm = new FormGroup({
        firstName: new FormControl(''),
        lastName: new FormControl(''),
        email: new FormControl(''),
        description: new FormControl(''),
      });
    });
  }
}