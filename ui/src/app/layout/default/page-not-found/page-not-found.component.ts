import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzResultModule } from 'ng-zorro-antd/result';

@Component({
  selector: 'app-page-not-found',
  imports: [NzResultModule, NzButtonModule, RouterLink],
  template: `
    <nz-result nzStatus="404" nzTitle="404" nzSubTitle="页面不存在，请检查菜单配置的路由是否与前端路由一致。">
      <div nz-result-extra>
        <a nz-button nzType="primary" routerLink="/default/dashboard/analysis">返回首页</a>
      </div>
    </nz-result>
  `
})
export class PageNotFoundComponent {}
