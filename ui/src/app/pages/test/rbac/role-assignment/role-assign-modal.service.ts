import { ComponentRef, inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

import { GLOBAL_TPL_MODAL_ACTION_TOKEN } from '@app/tpl/global-modal-btn-tpl/global-modal-btn-tpl-token';
import { GlobalModalBtnTplComponent } from '@app/tpl/global-modal-btn-tpl/global-modal-btn-tpl.component';
import { ModalFullStatusStoreService } from '@store/common-store/modal-full-status-store.service';
import { ModalWrapService } from '@widget/base-modal';

import { NzModalService } from 'ng-zorro-antd/modal';

import {
  RoleAssignModalComponent,
  RoleAssignModalData,
  RoleAssignModalResult
} from './role-assign-modal.component';

@Service()
export class RoleAssignModalService {
  private modal = inject(NzModalService);
  private modalFullStatusStoreService = inject(ModalFullStatusStoreService);
  /** 注入以激活全屏 effect */
  private readonly _modalWrapService = inject(ModalWrapService);
  private btnComponentRef: ComponentRef<GlobalModalBtnTplComponent> = inject(GLOBAL_TPL_MODAL_ACTION_TOKEN);

  open(data: RoleAssignModalData): Observable<RoleAssignModalResult> {
    const ref = this.modal.create({
      nzTitle: `分配权限资源组 · ${data.roleName}`,
      nzContent: RoleAssignModalComponent,
      nzData: data,
      nzWidth: 1100,
      nzFooter: null,
      nzMaskClosable: false,
      nzClosable: true,
      nzCloseIcon: this.btnComponentRef.instance.componentTpl(),
      nzStyle: { top: '40px' },
      nzBodyStyle: { maxHeight: '75vh', overflow: 'auto', padding: '16px 24px' }
    });
    return ref.afterClose.pipe(
      tap(() => this.modalFullStatusStoreService.$modalFullStatusStore.set(false)),
      map(result => (result as RoleAssignModalResult | undefined) ?? { saved: false })
    );
  }
}
