import { Component } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';
import { MailInfoDTO } from '../../../user/models/MailInfoDTO';
import { AuthService } from '../../../user/services/auth.service';
import { MatInput } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    MatCardModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatInput,
    MatFormFieldModule,
    FormsModule,
    NgIf
],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  public username: string = '';
  public password: string = '';
  public errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  public loginUser(): void {
    this.authService.loginUser(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => ( this.errorMessage = err.error?.message ?? "Login Failed!")
    });    
  }

  public registerUser(): void {
     this.authService.registerUser(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => ( this.errorMessage = err.error?.message ?? "Registration Failed!")
    });  
  }

  public checkDisable(): boolean {
    return this.username.length == 0 || this.password.length == 0;
  }
}
