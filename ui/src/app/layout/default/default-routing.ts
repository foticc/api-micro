import { Route } from '@angular/router';

import { JudgeLoginGuard } from '@core/services/common/guard/judgeLogin.guard';

import { DefaultComponent } from './default.component';

export default [
  {
    path: '',
    component: DefaultComponent,
    data: { preload: true },
    canActivateChild: [JudgeLoginGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        data: { preload: true },
        loadChildren: () => import('../../pages/dashboard/dashboard-routing')
      },
      {
        path: 'page-demo',
        loadChildren: () => import('../../pages/page-demo/page-demo-routing')
      },
      {
        path: 'feat',
        loadChildren: () => import('../../pages/feat/feat-routing.module')
      },
      {
        path: 'comp',
        loadChildren: () => import('../../pages/comp/comp-routing')
      },
      {
        path: 'level',
        loadChildren: () => import('../../pages/level/level-routing')
      },
      {
        path: 'about',
        title: '关于',
        data: { key: 'about' },
        loadComponent: () => import('../../pages/about/about.component').then(m => m.AboutComponent)
      },
      {
        path: 'system',
        loadChildren: () => import('../../pages/system/system-routing')
      },
      {
        path: 'test',
        loadChildren: () => import('../../pages/test/test-routing')
      },
      // 此路由用于tab刷新时占位组件
      {
        path: 'refresh-empty',
        title: 'refresh-empty',
        data: { key: 'refresh-empty', shouldDetach: 'no' },
        loadComponent: () => import('./refresh-empty/refresh-empty.component').then(m => m.RefreshEmptyComponent)
      },
      /** 后端菜单 path 在前端不存在时，留在布局内展示 404，不清会话 */
      {
        path: 'page-not-found',
        title: '页面不存在',
        data: { key: 'page-not-found', shouldDetach: 'no' },
        loadComponent: () => import('./page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent)
      },
      {
        path: '**',
        title: '页面不存在',
        data: { key: 'page-not-found', shouldDetach: 'no' },
        loadComponent: () => import('./page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent)
      }
    ]
  }
] satisfies Route[];
