import { Route } from '@angular/router';

export const appRoutes = [
  { path: '', redirectTo: '/login/login-form', pathMatch: 'full' },
  { path: 'blank', loadChildren: () => import('./layout/blank/blank-routing') },
  { path: 'login', data: { preload: true }, loadChildren: () => import('./pages/login/login-routing') },
  { path: 'default', data: { preload: true }, loadChildren: () => import('./layout/default/default-routing') },
  /** 未知路由进布局内 404；未登录由 JudgeLoginGuard 拦到登录页，避免误清会话 */
  { path: '**', redirectTo: '/default/page-not-found' }
] satisfies Route[];
