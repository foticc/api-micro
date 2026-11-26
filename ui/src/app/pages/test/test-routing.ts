import { Route } from '@angular/router';

/**
 * 对齐 sys_menu path：
 * - /default/test/dict
 * - /default/test/rbac/*
 * - /default/test/demo/*
 * - /default/test/iot/*
 * - /default/test/oauth2（分组）及 oauth2-* 叶子
 */
export default [
  { path: '', redirectTo: 'rbac', pathMatch: 'full' },
  {
    path: 'dict',
    title: 'menu.default:test:dict',
    data: { key: 'dict' },
    loadComponent: () => import('./dict/dict.component').then(m => m.DictComponent)
  },
  {
    path: 'rbac',
    title: 'menu.default:test:rbac',
    loadChildren: () => import('./rbac/rbac-routing')
  },
  {
    path: 'demo',
    title: 'menu.default:test:demo',
    loadChildren: () => import('./demo/demo-routing')
  },
  {
    path: 'iot',
    title: 'menu.default:test:iot',
    loadChildren: () => import('./iot/iot-routing')
  },
  {
    path: 'oauth2',
    title: 'menu.default:test:oauth2',
    redirectTo: 'oauth2-client',
    pathMatch: 'full'
  },
  {
    path: 'oauth2-client',
    title: 'menu.test:oauth2-client',
    data: { key: 'rbac-test-oauth2-client' },
    loadComponent: () => import('./oauth2-admin/client/oauth2-client-list.component').then(m => m.OAuth2ClientListComponent)
  },
  {
    path: 'oauth2-authorization',
    title: 'menu.test:oauth2-authorization',
    data: { key: 'rbac-test-oauth2-authorization' },
    loadComponent: () => import('./oauth2-admin/authorization/oauth2-authorization-list.component').then(m => m.OAuth2AuthorizationListComponent)
  },
  {
    path: 'oauth2-consent',
    title: 'menu.test:oauth2-consent',
    data: { key: 'rbac-test-oauth2-consent' },
    loadComponent: () => import('./oauth2-admin/consent/oauth2-consent-list.component').then(m => m.OAuth2ConsentListComponent)
  }
] satisfies Route[];
