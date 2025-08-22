import { Routes } from '@angular/router';
import { BlogComponent } from './page/blog/blog.component';
import { PageNotFoundComponent } from './page/pagenotfound/page-not-found.component';

export const routes: Routes = [
  { path: 'blog', component: BlogComponent },
  { path: '', redirectTo: '/blog', pathMatch: 'full' },
  { path: '**', component: PageNotFoundComponent },
];
