import { Routes } from '@angular/router';
import { HomePageComponent } from './framework/components/home-page/home-page.component';

export const routes: Routes = [
  // {
  //   path: '',
  //   component: // TO-DO: Login Component
  // },
  {
    path: '',
    component: HomePageComponent,
    title: 'Home Page',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  },
  {
    path: 'Home',
    component: HomePageComponent,
    title: 'Home Page',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  },
];