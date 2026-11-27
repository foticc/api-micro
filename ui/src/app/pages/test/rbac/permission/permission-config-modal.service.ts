import { ComponentRef, inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { GLOBAL_TPL_MODAL_ACTION_TOKEN } from '@app/tpl/global-modal-btn-tpl/global-modal-btn-tpl-token';
import { GlobalModalBtnTplComponent } from '@app/tpl/global-modal-btn-tpl/global-modal-btn-tpl.component';
import { ModalFullStatusStoreService } from '@store/common-store/modal-full-status-store.service';
import { ModalWrapService } from '@widget/base-modal';

import { NzModalService } from 'ng-zorro-antd/modal';

import { PermissionConfigComponent, PermissionConfigModalData } from './permission-config.component';

@Service()
export class PermissionConfigModalService {
  private modal = inject(NzModalService);
  private modalFullStatusStoreService = inject(ModalFullStatusStoreService);
  /** 注入以激活全屏 effect（给 openModals 加减 fullscreen-modal class） */
  private readonly _modalWrapService = inject(ModalWrapService);
  private btnComponentRef: ComponentRef<GlobalModalBtnTplComponent> = inject(GLOBAL_TPL_MODAL_ACTION_TOKEN);

  open(data: PermissionConfigModalData & { name?: string }): Observable<void> {
    const title = data.name ? `配置权限组 · ${data.name}` : '配置权限组';
    const ref = this.modal.create({
      nzTitle: title,
      nzContent: PermissionConfigComponent,
      nzData: { permissionId: data.permissionId } satisfies PermissionConfigModalData,
      nzWidth: 1100,
      nzFooter: null,
      nzMaskClosable: false,
      nzClosable: true,
      nzCloseIcon: this.btnComponentRef.instance.componentTpl(),
      nzStyle: { top: '40px' },
      nzBodyStyle: { maxHeight: '75vh', overflow: 'auto', padding: '16px 24px' }
    });
    return ref.afterClose.pipe(tap(() => this.modalFullStatusStoreService.$modalFullStatusStore.set(false)));
  }
}