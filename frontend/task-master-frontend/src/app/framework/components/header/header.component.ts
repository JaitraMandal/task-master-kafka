import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements OnInit{
  public navElements : any[] = [];

  constructor(
   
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
}