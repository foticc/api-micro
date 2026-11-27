import { Route } from '@angular/router';

/** 对齐 DB：/default/test/demo/* ，code 前缀 default:test:demo:* */
export default [
  { path: '', redirectTo: 'audit-demo', pathMatch: 'full' },
  {
    path: 'audit-demo',
    title: 'menu.default:test:demo:rbac-test-audit-demo',
    data: { key: 'rbac-test-audit-demo' },
    loadComponent: () => import('./audit-demo/audit-demo-list.component').then(m => m.AuditDemoListComponent)
  },
  {
    path: 'codegen',
    title: 'menu.default:test:demo:codegen',
    data: { key: 'rbac-test-codegen' },
    loadComponent: () => import('./codegen/codegen.component').then(m => m.CodegenComponent)
  },
  {
    path: 'product',
    title: 'menu.default:test:demo:product',
    data: { key: 'rbac-test-product' },
    loadComponent: () => import('./product/product.component').then(m => m.ProductComponent)
  }
] satisfies Route[];
