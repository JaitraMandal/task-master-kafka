import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements OnInit {
  public footerElements : any[] = [];

  ngOnInit(): void {
    this.footerElements = [{routeLabel : 'About Us', routeString: 'about-us'},
      {routeLabel : 'Contact Us', routeString: 'contact-us'},];
  }
}
