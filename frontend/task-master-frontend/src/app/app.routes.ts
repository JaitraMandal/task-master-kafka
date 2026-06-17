import { Routes } from '@angular/router';
import { HomePageComponent } from './framework/components/home-page/home-page.component';
import { AboutUsComponent } from './framework/components/about-us/about-us.component';
import { ContactUsComponent } from './framework/components/contact-us/contact-us.component';
import { NotFoundComponent } from './framework/components/not-found/not-found.component';
import { TaskParentComponent } from './user/components/task-parent/task-parent.component';
import { ProjectParentComponent } from './user/components/project-parent/project-parent.component';
import { LoginComponent } from './framework/components/login/login.component';
import { authGuard } from './user/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: TaskParentComponent,
    title: 'Tasks',
    canActivate: [authGuard], 
  },
  {
    path: 'tasks',
    component: TaskParentComponent,
    title: 'Tasks',
    canActivate: [authGuard], 
  },
  {
    path: 'projects',
    component: ProjectParentComponent,
    title: 'Projects',
    canActivate: [authGuard], 
  },
  {
    path: 'about-us',
    component: AboutUsComponent,
    title: 'About Us',
  },
  {
    path: 'contact-us',
    component: ContactUsComponent,
    title: 'Contact Us',
    canActivate: [authGuard], 
  }, 
  {
    path: '**',
    component: NotFoundComponent,
    title: 'Oops! Page Not Found!'
  }
];