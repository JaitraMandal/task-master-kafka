import { Routes } from '@angular/router';
import { HomePageComponent } from './framework/components/home-page/home-page.component';
import { AboutUsComponent } from './framework/components/about-us/about-us.component';
import { ContactUsComponent } from './framework/components/contact-us/contact-us.component';
import { NotFoundComponent } from './framework/components/not-found/not-found.component';
import { TaskParentComponent } from './user/components/task-parent/task-parent.component';

export const routes: Routes = [
  // {
  //   path: '',
  //   component: // TO-DO: Login Component
  // },
  {
    path: '',
    component: TaskParentComponent,
    title: 'Home Page',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  },
  {
    path: 'Home',
    component: TaskParentComponent,
    title: 'Home Page',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  },
  {
    path: 'About Us',
    component: AboutUsComponent,
    title: 'About Us',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  },
  {
    path: 'Contact Us',
    component: ContactUsComponent,
    title: 'Contact Us',
    canActivate: [], // TO-DO: Implement auth guard after implementation of the login service
  }, 
  {
    path: '**',
    component: NotFoundComponent,
    title: 'Oops! Page Not Found!'
  }
];