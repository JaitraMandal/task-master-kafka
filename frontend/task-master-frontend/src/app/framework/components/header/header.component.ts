import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../user/services/auth.service';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule,],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements OnInit{
  public navElements : any[] = [];

  constructor(
    private authService: AuthService,
    private router: Router
  ){

  }
  
  ngOnInit(): void {
    this.navElements = [{
      routeLabel: 'Tasks',
      routeString: 'tasks'
    },
  {
    routeLabel: 'Projects',
    routeString: 'projects'
  },];
  }  

  public checkLoginStatus(): boolean {
    return this.authService.isLoggedIn();
  }

  public logoutUser(): void {
    this.authService.logout();
    this.router.navigate(['/login'])
  }
}