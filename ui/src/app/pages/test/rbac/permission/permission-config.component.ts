import { Component, DestroyRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { RbacTestService } from '@services/system/rbac-test.service';
import { ModalFullStatusStoreService } from '@store/common-store/modal-full-status-store.service';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzWaveModule } from 'ng-zorro-antd/core/wave';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTabsModule } from 'ng-zorro-antd/tabs';

import { RbacPermission } from '../../models/rbac.models';
import { ApiPickerModalComponent } from '../../shared/api-picker-modal/api-picker-modal.component';
import { MenuPickerModalComponent } from '../../shared/menu-picker-modal/menu-picker-modal.component';

export interface PermissionConfigModalData {
  permissionId: number;
}

@Component({
  selector: 'app-permission-config',
  imports: [NzButtonModule, NzCardModule, NzWaveModule, NzSpinModule, NzTabsModule, MenuPickerModalComponent, ApiPickerModalComponent],
  templateUrl: './permission-config.component.html',
  styles: `
    .config-hint {
      margin-bottom: 12px;
      color: rgba(0, 0, 0, 0.45);
      font-size: 13px;
    }
    .config-footer {
      margin-top: 16px;
      text-align: right;
    }
  `
})
export class PermissionConfigComponent {
  readonly nzModalData: PermissionConfigModalData = inject(NZ_MODAL_DATA);
  private modalRef = inject(NzModalRef);
  private message = inject(NzMessageService);
  private rbacTestService = inject(RbacTestService);
  private modalFullStatusStoreService = inject(ModalFullStatusStoreService);
  private destroyRef = inject(DestroyRef);

  readonly menuPicker = viewChild(MenuPickerModalComponent);
  readonly apiPicker = viewChild(ApiPickerModalComponent);

  private permissionId = signal<number | null>(null);
  permission = signal<RbacPermission | null>(null);
  menuIds = signal<number[]>([]);
  apiIds = signal<number[]>([]);
  loading = signal(true);
  ready = signal(false);
  savingMenus = signal(false);
  savingApis = signal(false);

  readonly canSaveMenus = computed(() => this.ready() && (this.menuPicker()?.selectionReady() ?? false));
  readonly canSaveApis = computed(() => this.ready() && (this.apiPicker()?.selectionReady() ?? false));

  readonly hint = computed(() => {
    const current = this.permission();
    if (!current) {
      return '菜单和接口分开配置，各自保存。';
    }
    const moduleText = current.module ? ` · ${current.module}` : '';
    return `${current.code}${moduleText}。菜单和接口分开配置，各自保存。`;
  });

  constructor() {
    const id = Number(this.nzModalData.permissionId);
    if (!Number.isFinite(id) || id <= 0) {
      this.message.warning('权限不存在');
      this.close();
      return;
    }
    this.load(id);
  }

  saveMenus(): void {
    const id = this.permissionId();
    const menus = this.menuPicker();
    if (id == null || !menus || !this.canSaveMenus()) {
      return;
    }
    this.savingMenus.set(true);
    this.rbacTestService
      .bindPermissionMenus(id, menus.selectedMenuIds(), false)
      .pipe(
        finalize(() => this.savingMenus.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.message.success('菜单已保存'),
        error: () => undefined
      });
  }

  saveApis(): void {
    const id = this.permissionId();
    const apis = this.apiPicker();
    if (id == null || !apis || !this.canSaveApis()) {
      return;
    }
    this.savingApis.set(true);
    this.rbacTestService
      .bindPermissionApis(id, apis.selectedApiIds(), false)
      .pipe(
        finalize(() => this.savingApis.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.message.success('接口已保存'),
        error: () => undefined
      });
  }

  close(): void {
    this.modalFullStatusStoreService.$modalFullStatusStore.set(false);
    this.modalRef.destroy();
  }

  private load(id: number): void {
    this.loading.set(true);
    this.ready.set(false);
    this.permissionId.set(id);
    forkJoin({
      permission: this.rbacTestService.getPermission(id),
      menus: this.rbacTestService.getPermissionMenuIds(id),
      apis: this.rbacTestService.getPermissionApiIds(id)
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ permission, menus, apis }) => {
          this.permission.set(permission);
          this.menuIds.set(menus.ids ?? []);
          this.apiIds.set(apis.ids ?? []);
          this.ready.set(true);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.message.warning('权限不存在或加载失败');
          this.close();
        }
      });
  }
}
