import { Route } from '@angular/router';

export default [
  { path: '', redirectTo: 'product', pathMatch: 'full' },
  {
    path: 'product',
    title: 'menu.default:test:iot:iot-product',
    data: { key: 'iot-product' },
    loadComponent: () => import('./product/iot-product.component').then(m => m.IotProductComponent)
  },
  {
    path: 'device',
    title: 'menu.default:test:iot:iot-device',
    data: { key: 'iot-device' },
    loadComponent: () => import('./device/iot-device.component').then(m => m.IotDeviceComponent)
  },
  {
    path: 'property',
    title: 'menu.default:test:iot:iot-property',
    data: { key: 'iot-property' },
    loadComponent: () => import('./property/iot-property.component').then(m => m.IotPropertyComponent)
  },
  {
    path: 'demo',
    title: 'menu.default:test:iot:iot-demo',
    data: { key: 'iot-demo' },
    loadComponent: () => import('./demo/iot-demo.component').then(m => m.IotDemoComponent)
  }
] satisfies Route[];
