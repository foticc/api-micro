import { Route } from '@angular/router';

/** 对齐 DB：/default/test/rbac/* ，code 前缀 default:test:rbac:* */
export default [
  { path: '', redirectTo: 'permission', pathMatch: 'full' },
  {
    path: 'permission',
    title: 'menu.default:test:rbac:permissions',
    data: { key: 'rbac-permission' },
    loadComponent: () => import('./permission/permission-list.component').then(m => m.PermissionListComponent)
  },
  {
    path: 'role-assignment',
    title: 'menu.default:test:rbac:rbac-role-assignment',
    data: { key: 'rbac-role-assignment' },
    loadComponent: () => import('./role-assignment/role-list.component').then(m => m.RoleListComponent)
  },
  {
    path: 'menu',
    title: 'menu.default:test:rbac:rbac-test-menu',
    data: { key: 'rbac-test-menu' },
    loadComponent: () => import('./menu/test-menu.component').then(m => m.TestMenuComponent)
  },
  {
    path: 'account',
    title: 'menu.default:test:rbac:account',
    data: { key: 'rbac-test-account' },
    loadComponent: () => import('./account/test-account.component').then(m => m.TestAccountComponent)
  },
  {
    path: 'api',
    title: 'menu.default:test:rbac:test:api',
    data: { key: 'rbac-test-api' },
    loadComponent: () => import('./api/api-list.component').then(m => m.ApiListComponent)
  }
] satisfies Route[];
