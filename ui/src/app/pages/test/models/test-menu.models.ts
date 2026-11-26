/** 测试菜单模块表单/提交对象，与正式 `MenuListObj` 字段对齐 */
export interface TestMenuListObj {
  menuName: string;
  code: string;
  alIcon: string;
  icon: string;
  orderNum: number;
  menuType: 'C' | 'F';
  path: string;
  visible: 0 | 1;
  status: boolean;
  newLinkFlag: 0 | 1;
  id?: number;
  fatherId?: number;
}

import { MenuParentOption } from '../shared/menu-parent-tree.util';

/** 弹窗入参：在表单字段之外可携带上级权限码/路由前缀 */
export interface TestMenuModalData extends Partial<TestMenuListObj> {
  codePrefix?: string;
  pathPrefix?: string;
  /** 编辑时可在弹窗内更换父级 */
  allowChangeParent?: boolean;
  /** 当前编辑菜单 id，用于禁选自己及子孙 */
  editingId?: number;
  /** 构建父级树的扁平菜单列表 */
  menuOptions?: MenuParentOption[];
}
