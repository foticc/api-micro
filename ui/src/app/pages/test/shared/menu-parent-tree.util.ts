import { isMenuExternalLink } from './menu-prefix.util';
import { fnAddTreeDataGradeAndLeaf, fnFlatDataHasParentToTree } from '@utils/treeTableTools';

import { NzTreeNodeOptions } from 'ng-zorro-antd/core/tree';

export interface MenuParentOption {
  id: number;
  fatherId: number;
  menuName: string;
  menuType: string;
  path?: string;
  code?: string;
  newLinkFlag?: unknown;
}

export interface MenuParentSelectOption {
  id: number;
  label: string;
  disabled: boolean;
}

/** 收集某节点的全部子孙 id（不含自身） */
export function collectDescendantIds(menus: MenuParentOption[], rootId: number): Set<number> {
  const result = new Set<number>();
  const walk = (parentId: number): void => {
    for (const item of menus) {
      if (item.fatherId === parentId && item.id != null) {
        result.add(item.id);
        walk(item.id);
      }
    }
  };
  walk(rootId);
  return result;
}

/**
 * 构建「父级菜单」树选节点：仅菜单类型 C；禁选当前编辑节点及其子孙。
 * 顶部增加「顶级菜单」选项（key = '0'）。
 * ng-zorro v22 要求 key 为 string。
 */
export function buildParentMenuTreeNodes(menus: MenuParentOption[], editingId?: number): NzTreeNodeOptions[] {
  try {
    const disabledIds = editingId != null && editingId > 0 ? collectDescendantIds(menus, editingId) : new Set<number>();
    if (editingId != null && editingId > 0) {
      disabledIds.add(editingId);
    }

    const candidates = menus
      .filter(item => item.menuType === 'C' && item.id != null)
      .map(item => ({
        id: item.id,
        fatherId: Number(item.fatherId ?? 0),
        menuName: item.menuName,
        menuType: item.menuType,
        title: item.menuName || `菜单#${item.id}`,
        key: String(item.id),
        disabled: disabledIds.has(item.id) || isMenuExternalLink(item.newLinkFlag)
      }));

    const tree = fnAddTreeDataGradeAndLeaf(fnFlatDataHasParentToTree(candidates)) as NzTreeNodeOptions[];
    return [
      {
        title: '顶级菜单',
        key: '0',
        isLeaf: true
      },
      ...tree
    ];
  } catch {
    return [{ title: '顶级菜单', key: '0', isLeaf: true }];
  }
}

/** 扁平下拉选项（带缩进） */
export function buildParentMenuSelectOptions(menus: MenuParentOption[], editingId?: number): MenuParentSelectOption[] {
  const disabledIds = editingId != null && editingId > 0 ? collectDescendantIds(menus, editingId) : new Set<number>();
  if (editingId != null && editingId > 0) {
    disabledIds.add(editingId);
  }

  const nodes = buildParentMenuTreeNodes(menus, editingId);
  const result: MenuParentSelectOption[] = [];

  const walk = (list: NzTreeNodeOptions[], depth: number): void => {
    for (const node of list) {
      const id = Number(node.key ?? 0);
      const title = String(node.title ?? '');
      const pad = depth > 0 ? `${'　'.repeat(depth)}` : '';
      result.push({
        id,
        label: `${pad}${title}`,
        disabled: !!node.disabled || disabledIds.has(id)
      });
      const children = (node.children || []) as NzTreeNodeOptions[];
      if (children.length) {
        walk(children, depth + 1);
      }
    }
  };

  walk(nodes, 0);
  return result;
}
