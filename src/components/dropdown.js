/**
 * dropdown
 * 下拉菜单
 */

import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Popup, popupHooks } from './popup.js';
import { menu } from './menu.js';

export class Dropdown extends Popup {
  static componentName = 'dropdown';

  /**
   * 默认配置项
   * 可继承 {@link Popup.options} / {@link menu.options}
   */
  static options = {
    ...super.options,

    // The native popover itself is a DaisyUI menu, as in its Popover API example.
    _contentTag: 'ul',

    // popup 组件相关选项
    placement: 'bottom-start', // 弹出方位
    anim: 'downbit', // 弹出动画

    // menu 组件相关选项
    submenuMode: 'popup', // 子菜单的展示方式
    size: 'md', // 菜单尺寸

    // 是否自适应高度。开启后，将限制下拉菜单高度不超出可视区域，并自动出现纵向滚动条
    autoFitHeight: false,

    data: [], // 菜单数据结构
    submenuExpanded: false, // 是否初始展开所有子菜单

    // onClick: null, // 点击菜单项时的回调函数
  };

  static get CONST() {
    return {
      ...super.CONST,
      DATA_DROPDOWN_ID: 'data-dropdown-id',
      ELEM: 'dropdown',
    };
  }

  /**
   * 仅重载数据
   * @param {string|number} id - 实例 id
   * @param {Object} options - 配置项；仅允许重载与数据相关的选项，如:
   * `data、template`，其他选项将被忽略
   * @param  {...any} args - 保留参数，为了同 {@link Component.reload} 的参数一致
   * @returns {*} 返回值同 {@link Component.reload}
   */
  static reloadData(id, options, ...args) {
    const opts = { ...options };
    const allowedReloadKeys = new Set(['data', 'template']);

    Object.keys(opts).forEach((key) => {
      if (!allowedReloadKeys.has(key)) {
        delete opts[key];
      }
    });

    Object.assign(opts, { _renderMode: 'updateContent' });
    return this.reload(id, opts, ...args);
  }

  /**
   * 根元素首次创建后的内部钩子
   * @returns {void}
   */
  [popupHooks.kAfterCreate]() {
    const { $contentElem, options } = this;

    // daisyUI dropdown structure: .dropdown > ul.menu.dropdown-content.
    $contentElem
      .addClass('menu dropdown-content w-52 bg-base-100 rounded-box shadow-lg')
      .attr({
        role: 'menu',
        'aria-label': options.ariaLabel || 'Menu',
      });
    if (options.autoFitHeight) {
      $contentElem.addClass('max-h-[80vh] overflow-y-auto');
    }
  }

  /**
   * 层打开前的内部钩子
   * @returns {void}
   */
  [popupHooks.kBeforeOpen]() {
    const options = this.options;

    // 获取菜单结构
    const $menu = menu.generate({
      ...options,
      mode: 'vertical', // 固定为垂直菜单
    });

    // Keep the popover itself a valid DaisyUI <ul class="dropdown menu">.
    if (!$menu.children().length) {
      $menu.append(
        $('<li class="menu-disabled">').text(i18n.$t('dropdown.empty')),
      );
    }

    // Move only <li> children into the native popover menu root.
    options.content = $menu.children().detach();
  }

  /**
   * 层打开后的内部钩子
   * @returns {void}
   */
  [popupHooks.kAfterOpen]() {
    const options = this.options;

    // 销毁旧的 menu 实例
    this.menuInstance?.destroy();

    // 创建静态 menu 实例
    this.menuInstance = menu.render({
      elem: this.$contentElem,
      mode: 'vertical', // 固定为垂直菜单
      submenuMode: options.submenuMode,
      submenuTheme: options.submenuTheme,
      size: options.size,
      accordion: options.accordion,
      // The popover root already contains generated <li> children. Do not
      // pass data here: Menu would create a second detached <ul> instead.
      afterSubmenuOpen({ popupInstance }) {
        popupInstance.$rootElem.attr(CONST.DATA_DROPDOWN_ID, options.id);
      },
      onClick: ({ $item, e }) => {
        const data = $item.data('item') || {};

        if (data.disabled) return;

        // 触发 onClick 回调
        const clickResult = options.onClick?.({
          instance: this,
          options,
          data,
          $item,
          e,
        });

        // 若返回 false 则阻止后续操作
        if (clickResult === false) {
          return false;
        }

        // 关闭下拉菜单
        this.close();
      },
    });
  }

  /**
   * 层关闭后的内部钩子
   * @returns {void}
   */
  [popupHooks.kAfterClose]() {
    // 销毁 menu 组件实例
    this.menuInstance?.destroy();
    this.menuInstance = null;
  }

  destroy() {
    super.destroy();
  }
}

const CONST = Dropdown.CONST;

export { Dropdown as dropdown };
