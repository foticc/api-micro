import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { RbacTestService } from '@services/system/rbac-test.service';
import { ModalFullStatusStoreService } from '@store/common-store/modal-full-status-store.service';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzWaveModule } from 'ng-zorro-antd/core/wave';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { PermissionListFilters, RbacPermissionPageItem } from '../../models/rbac.models';

export interface RoleAssignModalData {
  roleId: number;
  roleName: string;
  roleDesc?: string;
}

export interface RoleAssignModalResult {
  saved: boolean;
}

@Component({
  selector: 'app-role-assign-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    NzFormModule,
    NzGridModule,
    NzTableModule,
    NzButtonModule,
    NzWaveModule,
    NzInputModule,
    NzCheckboxModule,
    NzIconModule,
    NzTagModule,
    NzSpinModule
  ],
  templateUrl: './role-assign-modal.component.html',
  styleUrl: './role-assign-modal.component.less'
})
export class RoleAssignModalComponent {
  readonly nzModalData: RoleAssignModalData = inject(NZ_MODAL_DATA);
  private modalRef = inject(NzModalRef<RoleAssignModalComponent, RoleAssignModalResult>);
  private message = inject(NzMessageService);
  private rbacTestService = inject(RbacTestService);
  private modalFullStatusStoreService = inject(ModalFullStatusStoreService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  assignKeyword = '';
  onlySelected = signal(false);
  assignLoading = signal(false);
  saving = signal(false);

  private assignPermissionFilters = signal<PermissionListFilters>({});
  private selectedPermissionIds = new Set<number>();
  allChecked = false;
  indeterminate = false;

  readonly roleId = this.nzModalData.roleId;
  readonly roleName = this.nzModalData.roleName;
  readonly roleDesc = this.nzModalData.roleDesc ?? '';

  assignPermissionsResource = this.rbacTestService.getPermissionsPageResource(() => {
    const keyword = this.assignPermissionFilters().keyword?.trim();
    return {
      pageIndex: 1,
      pageSize: 9999,
      filters: keyword ? { keyword } : {}
    };
  });

  permissionList = computed(() => {
    if (!this.assignPermissionsResource.hasValue()) {
      return [] as RbacPermissionPageItem[];
    }
    let list = this.assignPermissionsResource.value().list;
    if (this.onlySelected()) {
      list = list.filter(p => this.selectedPermissionIds.has(p.id));
    }
    return list;
  });

  private syncAssignPermissionState = effect(() => {
    this.assignLoading.set(this.assignPermissionsResource.isLoading());
    if (this.assignPermissionsResource.hasValue()) {
      this.refreshCheckedStatus();
      this.cdr.markForCheck();
    }
  });

  constructor() {
    this.loadRoleBindings();
  }

  selectedPermissionCount(): number {
    return this.selectedPermissionIds.size;
  }

  permissionListScroll(): { y: string } {
    return { y: '420px' };
  }

  searchPermissions(): void {
    const keyword = this.assignKeyword.trim();
    this.assignPermissionFilters.set(keyword ? { keyword } : {});
  }

  resetPermissionSearch(): void {
    this.assignKeyword = '';
    this.onlySelected.set(false);
    this.assignPermissionFilters.set({});
  }

  onOnlySelectedChange(checked: boolean): void {
    this.onlySelected.set(checked);
    this.cdr.markForCheck();
  }

  isPermissionChecked(row: RbacPermissionPageItem): boolean {
    return this.selectedPermissionIds.has(row.id);
  }

  onPermissionChecked(row: RbacPermissionPageItem, checked: boolean): void {
    if (checked) {
      this.selectedPermissionIds.add(row.id);
    } else {
      this.selectedPermissionIds.delete(row.id);
    }
    this.refreshCheckedStatus();
    this.cdr.markForCheck();
  }

  onAllPermissionChecked(checked: boolean): void {
    for (const row of this.permissionList()) {
      if (checked) {
        this.selectedPermissionIds.add(row.id);
      } else {
        this.selectedPermissionIds.delete(row.id);
      }
    }
    this.refreshCheckedStatus();
    this.cdr.markForCheck();
  }

  submitAssign(): void {
    if (this.selectedPermissionIds.size === 0) {
      this.message.warning('请至少选择一个权限资源组');
      return;
    }
    this.saving.set(true);
    this.rbacTestService
      .assignRolePermissions(this.roleId, [...this.selectedPermissionIds])
      .pipe(
        finalize(() => {
          this.saving.set(false);
          this.cdr.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => this.close(true)
      });
  }

  cancel(): void {
    this.close(false);
  }

  private close(saved: boolean): void {
    this.modalFullStatusStoreService.$modalFullStatusStore.set(false);
    this.modalRef.destroy({ saved });
  }

  private loadRoleBindings(): void {
    this.assignLoading.set(true);
    this.rbacTestService
      .getRole(this.roleId)
      .pipe(
        finalize(() => {
          this.assignLoading.set(false);
          this.cdr.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: role => {
          if (!role) {
            this.message.warning('角色不存在');
            this.close(false);
            return;
          }
          this.selectedPermissionIds = new Set(role.permissionIds);
          this.refreshCheckedStatus();
          this.cdr.markForCheck();
        },
        error: () => {
          this.message.warning('角色不存在或加载失败');
          this.close(false);
        }
      });
  }

  private refreshCheckedStatus(): void {
    const list = this.permissionList();
    if (list.length === 0) {
      this.allChecked = false;
      this.indeterminate = false;
      return;
    }
    const checkedCount = list.filter(r => this.isPermissionChecked(r)).length;
    this.allChecked = checkedCount === list.length;
    this.indeterminate = checkedCount > 0 && checkedCount < list.length;
  }
}
