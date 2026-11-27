import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';

import { TestMenuModalData } from '../../../models/test-menu.models';
import { buildParentMenuSelectOptions, MenuParentOption, MenuParentSelectOption } from '../../../shared/menu-parent-tree.util';
import { buildMenuCodePrefix, buildMenuPathPrefix, isMenuExternalLink, mergeMenuPrefix } from '../../../shared/menu-prefix.util';
import { IconSelComponent } from '@shared/biz-components/icon-sel/icon-sel.component';
import { fnCheckForm } from '@utils/tools';
import { BasicConfirmModalComponent } from '@widget/base-modal';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSafeAny } from 'ng-zorro-antd/core/types';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';

type MenuType = 'C' | 'F';

@Component({
  selector: 'app-test-menu-modal',
  templateUrl: './test-menu-modal.component.html',
  imports: [
    FormsModule,
    NzFormModule,
    ReactiveFormsModule,
    NzGridModule,
    NzInputModule,
    NzRadioModule,
    NzButtonModule,
    IconSelComponent,
    NzInputNumberModule,
    NzSwitchModule,
    NzSelectModule
  ]
})
export class TestMenuModalComponent extends BasicConfirmModalComponent implements OnInit {
  validateForm!: FormGroup;
  selIconVisible = false;
  codePrefix = '';
  pathPrefix = '';
  isExternalLink = false;
  readonly parentOptions = signal<MenuParentSelectOption[]>([]);
  menuType: MenuType = 'C';
  private menuOptions: MenuParentOption[] = [];
  private basePathPrefix = '';
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  private injectedData = inject(NZ_MODAL_DATA, { optional: true }) as TestMenuModalData | null;
  override modalRef = inject(NzModalRef);

  override getCurrentValue(): Observable<NzSafeAny> {
    if (!fnCheckForm(this.validateForm)) {
      return of(false);
    }
    const value = this.validateForm.getRawValue();
    const external = isMenuExternalLink(value.newLinkFlag);
    return of({
      ...value,
      fatherId: Number(value.fatherId ?? 0),
      code: mergeMenuPrefix(value.code, this.codePrefix),
      path: this.menuType === 'C' && !external ? mergeMenuPrefix(value.path, this.pathPrefix) : value.path
    });
  }

  initForm(): void {
    this.validateForm = this.fb.group({
      menuName: [null, [Validators.required]],
      code: [null, [Validators.required]],
      orderNum: [1],
      menuType: ['C'],
      path: [null, [Validators.required]],
      visible: [true],
      status: [true],
      newLinkFlag: [false],
      icon: [null],
      alIcon: [null],
      fatherId: [0]
    });
  }

  seledIcon(e: string): void {
    this.validateForm.get('icon')?.setValue(e);
  }

  setFormStatusByType(methodName: 'disable' | 'enable'): void {
    this.validateForm.get('newLinkFlag')?.[methodName]();
    this.validateForm.get('icon')?.[methodName]();
    this.validateForm.get('alIcon')?.[methodName]();
    this.validateForm.get('visible')?.[methodName]();
    this.validateForm.get('path')?.[methodName]();
  }

  changeMenuType(type: MenuType): void {
    this.menuType = type;
    if (type === 'F') {
      this.setFormStatusByType('disable');
    } else {
      this.setFormStatusByType('enable');
    }
  }

  private resolveModalData(): TestMenuModalData {
    const fromConfig = (this.modalRef.getConfig()?.nzData ?? {}) as TestMenuModalData;
    const injected = this.injectedData ?? {};
    return { ...fromConfig, ...injected };
  }

  private syncPathPrefix(isExternal?: boolean): void {
    const external = isExternal ?? isMenuExternalLink(this.validateForm.get('newLinkFlag')?.value);
    this.isExternalLink = external;
    this.pathPrefix = external ? '' : this.basePathPrefix;
  }

  private applyParentPrefixes(fatherId: number): void {
    if (!fatherId || fatherId <= 0) {
      this.codePrefix = '';
      this.basePathPrefix = '';
      this.syncPathPrefix();
      return;
    }
    const parent = this.menuOptions.find(item => item.id === fatherId);
    if (!parent || parent.menuType !== 'C' || isMenuExternalLink(parent.newLinkFlag)) {
      this.codePrefix = '';
      this.basePathPrefix = '';
      this.syncPathPrefix();
      return;
    }
    this.codePrefix = buildMenuCodePrefix(String(parent.code ?? ''));
    this.basePathPrefix = buildMenuPathPrefix(String(parent.path ?? ''));
    this.syncPathPrefix();
  }

  ngOnInit(): void {
    this.initForm();
    const data = this.resolveModalData();
    this.menuOptions = Array.isArray(data.menuOptions) ? data.menuOptions : [];
    this.parentOptions.set(buildParentMenuSelectOptions(this.menuOptions, data.editingId));

    this.validateForm
      .get('newLinkFlag')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => {
        this.syncPathPrefix(isMenuExternalLink(value));
        this.cdr.markForCheck();
      });

    this.validateForm
      .get('fatherId')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => {
        this.applyParentPrefixes(Number(value ?? 0));
        this.cdr.markForCheck();
      });

    this.codePrefix = data.codePrefix ?? '';
    this.basePathPrefix = data.pathPrefix ?? '';
    if (data.menuType) {
      this.changeMenuType(data.menuType);
    }
    const {
      codePrefix: _codePrefix,
      pathPrefix: _pathPrefix,
      allowChangeParent: _allowChangeParent,
      editingId: _editingId,
      menuOptions: _menuOptions,
      ...formData
    } = data;
    this.validateForm.patchValue({
      ...formData,
      fatherId: formData.fatherId ?? 0
    });
    this.syncPathPrefix();
    this.cdr.markForCheck();
  }
}
