/**
 * popup
 * 附着弹出层
 */

import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component, ComponentHooks } from '../core/component.js';

const device = lay.device();
export const clickOrMousedown = device.mobile ? 'touchstart' : 'mousedown';

// 组件钩子符号集
export const popupHooks = Object.freeze({
  kAfterCreate: Symbol('Popup.afterCreate'), // 根元素首次创建后
  kOnRender: Symbol('Popup.onRender'), // 组件渲染时
  kBeforeOpen: Symbol('Popup.beforeOpen'), // 层打开前
  kAfterOpen: Symbol('Popup.afterOpen'), // 层打开后
  kAfterClose: Symbol('Popup.afterClose'), // 层关闭后
  kAfterOpenAnimation: Symbol('Popup.afterOpenAnimation'), // 层打开动画完成后
  kOnClickOutside: Symbol('Popup.onClickOutside'), // 点击层外部时
});

export class Popup extends Component {
  static componentName = 'popup';

  // 默认配置项
  static options = {
    content: '', // 层内容
    trigger: 'click', // 触发的事件类型

    // 弹出方位。可选值：top|right|bottom|left|top-start|top-end|right-start|right-end|bottom-start|bottom-end|left-start|left-end
    placement: 'top',
    anchorName: '',

    // 是否显示箭头
    showArrow: false,

    // 弹出层与目标元素的偏移量，单位 px
    // 同时作用于翻转和位移时的边界间距
    offset: 5,

    // 层处于打开状态时，再次点击目标元素的行为。可选值: close|reopen|keep
    // 该选项仅当 trigger 为 click/mousedown/touchstart 时生效
    repeatClick: 'close',

    // 层弹出时的动画。支持 anim.css 中的所有动画类
    anim: 'fadein',

    // 延时打开和关闭层毫秒数
    // 仅当 `trigger` 为 `hover / mouseenter` 时生效
    openDelay: 200,
    closeDelay: 300,

    // defaultOpen: false, // 是否初始默认打开层
    // theme: 'light', // 主题。可选值: light|dark
    // className: '', // 自定义样式类名
    // style: '', // 设置最外层 style 属性
    // backdrop: 0, // 遮罩

    // afterOpen: null, // 层打开后的回调函数
    // afterClose: null, // 层关闭后的回调函数
    // onClickOutside: null, // 点击层外部时的事件处理；返回 false 时阻止关闭层
  };

  static get CONST() {
    return {
      ...super.CONST,
      ELEM_ROOT: 'dropdown',

      // daisyUI is the visual foundation; this root class is also the JS hook.
      ROOT_BASE_CLASS: 'dropdown',
    };
  }

  // 实例方法静态委托
  static {
    this.delegateInstanceMethods([
      'open',
      'close',
      'updateContent',
      'isRootElemMounted',
      'delayClose',
    ]);
  }

  /**
   * 定制弹出 Tooltip 提示层
   * @param {Object} options - 配置项；同 {@link Popup.options}，
   * 其中 `showArrow` 不可重置
   * @returns {Popup} 返回 Popup 实例
   */
  static tooltip(options = {}) {
    return this.render({
      ...options,
      trigger: 'mouseenter',
      closeDelay: 150,
      _daisyTooltip: true,
    });
  }

  // 构造函数
  constructor(options) {
    super({
      target: 'body', // 目标对象。非文档化选项
      ...options,
    });

    Object.assign(this.options, {
      $target: $(this.options.target),
    });

    this.overrideArrayOptions(options);
    this.stopClickOutsideEvent = $.noop;
  }

  /**
   * 渲染
   * @returns {void}
   */
  render() {
    this.#normalizeOptions();

    // 首次渲染时，创建根元素
    if (!this.$rootElem) {
      this.#createRootElem();

      // 执行根元素首次创建后的内部钩子
      this[popupHooks.kAfterCreate]?.();
    }

    // 执行组件渲染时的内部钩子
    this[popupHooks.kOnRender]?.();

    this.#renderRootElem();
    this.#events();
  }

  /**
   * 渲染后且 `afterRender` 回调执行后的内部钩子
   * @returns {void}
   */
  [ComponentHooks.kOnAfterRender]() {
    const options = this.options;

    // 初始打开层的条件
    if (options.defaultOpen || this.isRootElemMounted()) {
      this.open();
    }
  }

  /**
   * 打开层
   * @returns {void}
   */
  open() {
    const { options, $rootElem, $contentElem, constructor } = this;
    const params = { instance: this, options };

    // 执行层打开前的内部钩子；返回 false 则阻止打开
    const beforeOpenResult = this[popupHooks.kBeforeOpen]?.();

    if (beforeOpenResult === false) return;

    // 是否仅更新内容
    if (options._renderMode === 'updateContent' && this.isRootElemMounted()) {
      this.updateContent(options.content);
      delete options._renderMode;
    } else {
      // 填充内容
      $contentElem.empty();
      if (options.content?.jquery || options.content?.nodeType) {
        $contentElem.append(options.content);
      } else {
        $contentElem.html(options.content);
      }

      this.close(); // 关闭旧层

      if (options._daisyTooltip) {
        $rootElem.addClass('tooltip-open');
      } else {
        options.$target.append($rootElem); // 添加到文档顶层
        const rootElem = $rootElem[0];
        this.usesNativePopover = typeof rootElem.showPopover === 'function';
        if (!this.usesNativePopover) {
          throw new Error('This popup requires the browser Popover API.');
        }
        rootElem.showPopover();
        this.#onClickOutside();
      }

      // Keep hover-triggered popups open while the pointer enters their panel.
      if (options.trigger === 'mouseenter' && !options._daisyTooltip) {
        $rootElem
          .off('.layPopupHover')
          .on('mouseenter.layPopupHover', () => {
            clearTimeout(this.timer);
          })
          .on('mouseleave.layPopupHover', () => {
            this.delayClose();
          });
      }

      // 动画完成的事件
      const animationendEventName = `animationend${constructor.CONST.EVENT_NAMESPACE}`;
      $rootElem.on(animationendEventName, (e) => {
        if (e.target !== $rootElem[0]) return;

        // 根元素执行一次动画后，即解绑
        $rootElem.off(animationendEventName);

        // 执行层打开动画完成后的钩子
        this[popupHooks.kAfterOpenAnimation]?.();
        options.afterOpenAnimation?.(params);
      });

    }

    // 执行层打开后的钩子
    this[popupHooks.kAfterOpen]?.();
    options.afterOpen?.(params);
  }

  /**
   * 关闭层
   * @returns {void}
   */
  close() {
    const options = this.options;
    const $rootElem = this.$rootElem;

    this.stopClickOutsideEvent();

    const rootElem = $rootElem?.[0];
    const wasOpen = this.isRootElemMounted();

    if (options._daisyTooltip) {
      if (wasOpen) {
        $rootElem.removeClass('tooltip-open');
        this[popupHooks.kAfterClose]?.();
        options.afterClose?.({ instance: this, options });
      }
    } else if (rootElem?.isConnected) {
      if (
        this.usesNativePopover &&
        typeof rootElem.hidePopover === 'function' &&
        rootElem.matches(':popover-open')
      ) {
        rootElem.hidePopover();
      }

      this.usesNativePopover = false;
      $rootElem.off('.layPopupHover');
      $rootElem.remove();
      this.$contextAnchor?.remove();
      this.$contextAnchor = null;

      // 执行层关闭后的钩子
      this[popupHooks.kAfterClose]?.();
      options.afterClose?.({ instance: this, options });
    }

    delete options._renderMode; // 移除私有选项
  }

  /**
   * 更新层内容
   * @param {string} content - 新内容
   */
  updateContent(content = '') {
    if (this.isRootElemMounted()) {
      this.options.content = content;
      const $content = this.$contentElem.empty();
      if (content?.jquery || content?.nodeType) $content.append(content);
      else $content.html(content);
    }
  }

  /**
   * 层元素是否已存在于目标元素中
   * @returns {boolean} - 若存在，则返回 true
   */
  isRootElemMounted() {
    const rootElem = this.$rootElem?.[0];
    if (!rootElem?.isConnected) return false;
    if (this.options._daisyTooltip) return rootElem.classList.contains('tooltip-open');
    return Boolean(this.usesNativePopover && rootElem.matches(':popover-open'));
  }

  /**
   * 延迟关闭层
   * @returns {void}
   */
  delayClose() {
    const options = this.options;

    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.close();
    }, options.closeDelay);
  }

  /**
   * 重写 destroy 方法
   * @returns {void}
   */
  destroy() {
    clearTimeout(this.timer);
    this.timer = null;
    this.close();

    if (this.options._daisyTooltip) {
      const trigger = this.options.$elem?.[0];
      if (trigger && this.$rootElem?.[0]?.contains(trigger)) {
        this.$rootElem.before(trigger);
      }
      this.$rootElem?.remove();
      if (trigger && this.originalDescribedBy === null) {
        trigger.removeAttribute('aria-describedby');
      } else if (trigger && this.originalDescribedBy !== undefined) {
        trigger.setAttribute('aria-describedby', this.originalDescribedBy);
      }
    }

    if (
      this.$anchorElement &&
      this.$anchorElement.style.anchorName === this.appliedAnchorName
    ) {
      this.$anchorElement.style.anchorName = this.originalAnchorName || '';
    }
    this.$anchorElement = null;
    this.appliedAnchorName = null;

    super.destroy();
  }

  /**
   * 规范化选项
   * @returns {void}
   */
  #normalizeOptions() {
    const options = this.options;

    // 若传入 hover，则规范化为 mouseenter
    if (options.trigger === 'hover') {
      options.trigger = 'mouseenter';
    }

    // 确保 offset 为有效数字
    options.offset = Number(options.offset);
    if (!Number.isFinite(options.offset)) {
      options.offset = this.constructor.options.offset;
    }
  }

  /**
   * 创建根元素
   * @returns {void}
   */
  #createRootElem() {
    const isTooltip = Boolean(this.options._daisyTooltip);
    const contentTag = this.options._contentTag === 'ul' ? 'ul' : 'div';
    const $rootElem = (this.$rootElem = isTooltip
      ? $('<span class="tooltip">')
      : $(
          `<div class="${CONST.ROOT_BASE_CLASS}" popover="manual"></div>`,
        ));
    const $contentElem = (this.$contentElem = isTooltip
      ? $('<span class="tooltip-content">')
      : $(`<${contentTag} class="dropdown-content"></${contentTag}>`));

    if (!isTooltip) {
      // daisyUI dropdowns use a wrapper for positioning and a dedicated
      // dropdown-content child. Keep the Popover API on the wrapper so the
      // panel can escape clipping without breaking daisyUI's DOM contract.
      $rootElem.append($contentElem);
    }

    if (isTooltip) {
      const trigger = this.options.$elem?.[0];
      this.originalDescribedBy = trigger?.getAttribute('aria-describedby') ?? null;
      if (trigger) {
        if (trigger.parentNode) trigger.parentNode.insertBefore($rootElem[0], trigger);
        else document.body.append($rootElem[0]);
        $rootElem.append(trigger);
        const display = getComputedStyle(trigger).display;
        if (['block', 'flex', 'grid', 'table'].includes(display)) {
          $rootElem.addClass('block');
        }
        const tooltipId = 'lay-popup-tooltip-' + this.options.id;
        $contentElem.attr({ id: tooltipId, role: 'tooltip' });
        trigger.setAttribute(
          'aria-describedby',
          [this.originalDescribedBy, tooltipId].filter(Boolean).join(' '),
        );
      }
      $rootElem.append($contentElem);
      return;
    }

    // daisyUI's native popover method places the menu/panel itself in the
    // top layer. The popover root is the dropdown content; no extra wrapper
    // or independently positioned child is needed.
    $rootElem.on('toggle', (event) => {
      const nativeEvent = event.originalEvent || event;
      if (
        nativeEvent.newState === 'closed' &&
        $rootElem[0].isConnected &&
        !this.isRootElemMounted()
      ) {
        this.close();
      }
    });
  }

  /**
   * 渲染根元素
   * @returns {void}
   */
  #renderRootElem() {
    const { options, $rootElem } = this;

    this.#applyRootElemAttrs();

    const [rawSide = 'bottom', rawAlign = 'start'] = String(
      options.placement || 'bottom-start',
    ).split('-');

    if (options._daisyTooltip) {
      const side = ['top', 'bottom', 'left', 'right'].includes(rawSide)
        ? rawSide
        : 'top';
      const align = ['start', 'center', 'end'].includes(rawAlign)
        ? rawAlign
        : 'center';
      $rootElem.removeClass(
        'tooltip-top tooltip-bottom tooltip-left tooltip-right tooltip-start tooltip-center tooltip-end',
      );
      $rootElem.addClass(`tooltip tooltip-${side} tooltip-${align}`);
      const offset = Number(options.offset);
      $rootElem[0].style.setProperty(
        '--tt-off',
        `calc(100% + ${Number.isFinite(offset) ? offset : 0}px)`,
      );
      return;
    }

    const anchorName =
      options.anchorName ||
      '--popup-' + String(options.id).replace(/[^a-zA-Z0-9_-]/g, '-');
    options.anchorName = anchorName;

    // daisyUI's documented structure is .dropdown > .dropdown-content.
    // The wrapper is promoted to the browser top layer; the content child
    // retains daisyUI's own placement, surface and menu styles.
    $rootElem.removeClass(
      'dropdown-top dropdown-bottom dropdown-left dropdown-right dropdown-start dropdown-center dropdown-end',
    );
    $rootElem.addClass(`dropdown dropdown-${rawSide} dropdown-${rawAlign}`);

    if (!$contentElem.hasClass('menu')) {
      $contentElem.addClass('bg-base-100 rounded-box shadow-lg p-4');
    }

    // Anchor positioning belongs to dropdown-content, not its wrapper.
    // Preserve the legacy offset without replacing daisyUI's placement rules.
    const offset = Number(options.offset);
    const gap = Number.isFinite(offset) ? offset : 0;
    const contentStyle = $contentElem[0].style;
    contentStyle.marginBlockStart = '';
    contentStyle.marginBlockEnd = '';
    contentStyle.marginInlineStart = '';
    contentStyle.marginInlineEnd = '';
    if (rawSide === 'bottom') contentStyle.marginBlockStart = gap + 'px';
    else if (rawSide === 'top') contentStyle.marginBlockEnd = gap + 'px';
    else if (rawSide === 'right') contentStyle.marginInlineStart = gap + 'px';
    else if (rawSide === 'left') contentStyle.marginInlineEnd = gap + 'px';

    contentStyle.positionAnchor = anchorName;

    if (options.trigger !== 'contextmenu') {
      const anchor = options.$elem[0];
      if (this.$anchorElement !== anchor) {
        if (
          this.$anchorElement &&
          this.$anchorElement.style.anchorName === this.appliedAnchorName
        ) {
          this.$anchorElement.style.anchorName = this.originalAnchorName || '';
        }
        this.$anchorElement = anchor;
        this.originalAnchorName = anchor.style.anchorName;
      }
      anchor.style.anchorName = anchorName;
      this.appliedAnchorName = anchorName;
    }

  }

  // 记录已应用的根元素属性
  #appliedRootAttrs = {};

  /**
   * 应用根元素属性
   * @returns {void}
   */
  #applyRootElemAttrs() {
    const { options, $rootElem } = this;
    const applied = this.#appliedRootAttrs;

    // 排除根元素基础类名
    const className = options.className
      ?.split(/\s+/)
      .filter((cls) => cls && !ROOT_BASE_CLASS_SET.has(cls))
      .join(' ');

    // 清理旧的属性
    $rootElem.removeClass(applied.className);

    applied.anim = null;

    // 添加自定义类名
    if (className) {
      $rootElem.addClass((applied.className = className));
    } else {
      applied.className = null;
    }

    // 设置 style 属性
    $rootElem.attr('style', options.style);

    // 设置主题
    if (options.theme) $rootElem.attr('data-theme', options.theme);
    else $rootElem.removeAttr('data-theme');
  }

  /**
   * 事件处理
   */
  #events() {
    const options = this.options;
    const $elem = options._daisyTooltip ? this.$rootElem : options.$elem;

    // 是否鼠标移入时触发
    const isMouseEnter = options.trigger === 'mouseenter';
    const eventNamespace = this.constructor.CONST.EVENT_NAMESPACE;
    const trigger = `${options.trigger}${eventNamespace}`;

    // 始终先解除上一个触发元素的事件（如重载时改变 elem 的情况）
    this.$activeElem?.off(eventNamespace);
    $elem.off(eventNamespace);
    this.$activeElem = $elem;

    // 触发元素事件
    $elem.on(trigger, (e) => {
      clearTimeout(this.timer);
      this.e = e;

      if (options.trigger === 'contextmenu') {
        const anchor = this.$contextAnchor || document.createElement('span');
        Object.assign(anchor.style, {
          position: 'fixed',
          left: e.clientX + 'px',
          top: e.clientY + 'px',
          width: '1px',
          height: '1px',
          anchorName: options.anchorName,
        });
        if (!anchor.isConnected) document.body.append(anchor);
        this.$contextAnchor = anchor;
      }

      // 层是否已打开
      const opened = this.isRootElemMounted();

      // 若为鼠标移入事件，则延迟触发
      if (isMouseEnter) {
        if (!opened) {
          this.timer = setTimeout(() => {
            this.open();
          }, options.openDelay);
        }
      } else {
        // 若层已处于打开状态，则根据 repeatClick 值，决定层的行为
        if (opened) {
          const CLICK_TRIGGERS = ['click', 'mousedown', 'touchstart'];

          // 仅当 trigger 为「点击类」事件时处理 repeatClick
          if (CLICK_TRIGGERS.includes(options.trigger)) {
            if (options.repeatClick === 'close') {
              this.close();
            } else if (options.repeatClick === 'reopen') {
              this.open();
            }
          }
        } else {
          this.open();
        }
      }

      e.preventDefault();
    });

    // 如果是鼠标移入事件
    if (isMouseEnter) {
      // 绑定目标元素鼠标移出事件
      $elem.on(`mouseleave${eventNamespace}`, () => {
        this.delayClose();
      });
    }
  }

  /**
   * 点击层外部时的事件
   * @returns {void}
   */
  #onClickOutside() {
    const options = this.options;
    const isCtxMenu = options.trigger === 'contextmenu';
    const isTopElem = lay.isTopElem(options.$elem[0]);

    this.stopClickOutsideEvent();

    const stop = lay.onClickOutside(
      this.$rootElem[0],
      (e) => {
        const params = { e };

        // 执行内部 onClickOutside 钩子；返回 false 则阻止关闭
        const hookResult = this[popupHooks.kOnClickOutside]?.(params);

        if (hookResult === false) return;

        // 执行传入的 onClickOutside 回调；返回 false 则阻止关闭
        const callbackResult = options.onClickOutside?.({
          ...params,
          instance: this,
          options,
        });

        if (callbackResult === false) return;

        this.close();
      },
      {
        ignore: isCtxMenu || isTopElem ? null : [options.$elem[0]],
        event: clickOrMousedown,
        capture: false,
        detectIframe: true,
      },
    );

    const onEscape = (event) => {
      if (event.key !== 'Escape' || !this.isRootElemMounted()) return;
      event.preventDefault();
      this.close();
    };
    document.addEventListener('keydown', onEscape);

    this.stopClickOutsideEvent = () => {
      stop();
      document.removeEventListener('keydown', onEscape);
      this.stopClickOutsideEvent = $.noop;
    };
  }
}

const CONST = Popup.CONST;

// 根元素基础类名集合
const ROOT_BASE_CLASS_SET = new Set(CONST.ROOT_BASE_CLASS.split(/\s+/));

export { Popup as popup };
