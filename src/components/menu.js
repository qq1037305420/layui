/**
 * menu
 * Native nested HTML menus rendered with daisyUI.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const getItemName = (item, fieldNames) => item?.[fieldNames.title] ?? '';
// Keep compatibility with both the native children field and Layui's legacy child field.
const getChildren = (item, fieldNames) =>
  item?.[fieldNames.children] ?? item?.children ?? item?.child ?? [];

const makeMenuItem = (item, options, fieldNames, indexPath = []) => {
  const $li = $('<li>');
  $li.data('item', item);
  $li.attr('data-menu-index', indexPath.join('.'));

  if (item.type === '-') {
    // daisyUI menu.css styles an empty <li> as a non-interactive separator.
    // Keep this list item empty: daisyUI styles empty menu list items as
    // separators, while child elements receive menu-item interaction styles.
    $li.attr('role', 'separator');
    return $li;
  }

  if (item.type === 'group' || item.type === 'title') {
    $li.addClass('menu-title');
    $('<span>')
      .text(item.title ?? item.label ?? '')
      .appendTo($li);
    return $li;
  }

  const children = getChildren(item, fieldNames);
  const hasChildren = Array.isArray(children) && children.length > 0;
  const template = item.template || options.template;
  const title =
    typeof template === 'function'
      ? template.call(item, item)
      : lay.escape(String(getItemName(item, fieldNames)));

  const $label =
    item.href && !item.disabled
      ? $('<a>').attr('href', item.href).attr('target', item.target || '_self')
      : $('<button type="button">');

  if (item.disabled) {
    $li.addClass('menu-disabled').attr('aria-disabled', 'true');
    $label.attr('aria-disabled', 'true').prop('disabled', true);
  }
  const icon = item.icon ?? options.defaultIcon;
  if (icon) {
    $label.append($('<span class="shrink-0" aria-hidden="true">').html(String(icon)));
  }

  $label.append($('<span class="min-w-0">').html(title));
  if (item.badge !== undefined) {
    $label.append($('<span class="badge badge-sm">').text(String(item.badge)));
  }

  const $group = $('<ul>');
  if (hasChildren) {
    const $details = $('<details>').prop(
      'open',
      lay.hasOwn(item, 'expanded') ? Boolean(item.expanded) : Boolean(options.submenuExpanded),
    );

    const usePopup =
      options.mode === 'horizontal' || options.submenuMode === 'popup';
    if (options.submenuTheme && options.submenuTheme !== 'auto') {
      $group.attr('data-theme', options.submenuTheme);
    }

    if (usePopup) {
      // Use daisyUI's native details dropdown for both horizontal menus and
      // vertical menus configured with submenuMode="popup".
      const placement = options.mode === 'horizontal'
        ? indexPath.length > 1
          ? 'dropdown-right dropdown-start'
          : 'dropdown-bottom dropdown-start'
        : 'dropdown-right dropdown-start';
      $details.addClass('dropdown ' + placement);
      $group.addClass('menu dropdown-content w-52 rounded-box bg-base-100 shadow-sm');
    }

    const $summary = $('<summary class="items-center">');
    $('<span class="min-w-0 flex-1">').append($label.contents()).appendTo($summary);
    $details.append($summary);
    children.forEach((child, childIndex) => {
      $group.append(makeMenuItem(child, options, fieldNames, [...indexPath, childIndex]));
    });
    $details.append($group);
    $li.append($details);

    // A summary is a disclosure control, not a link. Keep a parent href as
    // a sibling menu item so navigation remains available without nesting
    // an interactive anchor inside <summary>.
    if (item.href && !item.disabled) {
      $li.addClass('flex-row items-center');
      $details.addClass('grow min-w-0');
      $('<a class="shrink-0">')
        .attr('href', item.href)
        .attr('target', item.target || '_self')
        .attr('aria-label', 'Open ' + String(getItemName(item, fieldNames)))
        .text('↗')
        .appendTo($li);
    }
  } else {
    $li.append($label);
  }

  if (item.className) $li.addClass(item.className);
  if (item.disabled) $li.attr('aria-disabled', 'true');
  return $li;
};

export class Menu extends Component {
  static componentName = 'menu';

  static options = {
    elem: '[data-lay-component="menu"]',
    mode: 'vertical',
    submenuMode: 'inline',
    accordion: false,
    submenuOpenDelay: 200,
    submenuCloseDelay: 300,
    popupOffset: 5,
    collapsed: false,
    defaultIcon: '',
    size: 'md',
    theme: 'auto',
    submenuTheme: 'auto',
    data: null,
    submenuExpanded: false,
  };

  static get CONST() {
    return {
      ...super.CONST,
      ELEM: 'menu',
      ELEM_TITLE: 'menu-title',
    };
  }

  static {
    this.delegateInstanceMethods(['refresh', 'expand', 'collapse', 'expandSubmenus', 'collapseSubmenus', 'select']);
  }

  static generate(options = {}) {
    const fieldNames = {
      title: 'title',
      children: 'children',
      ...(options.fieldNames || {}),
    };
    const $menu = $('<ul class="menu">')
      .toggleClass('w-full', options.mode !== 'horizontal')
      .attr('data-lay-component', 'menu')
      .attr('aria-label', options.ariaLabel || 'Menu');

    if (options.mode === 'horizontal') $menu.addClass('menu-horizontal');
    const sizeClass = {
      xs: 'menu-xs',
      sm: 'menu-sm',
      md: 'menu-md',
      lg: 'menu-lg',
      xl: 'menu-xl',
    }[options.size];
    if (sizeClass) $menu.addClass(sizeClass);
    if (options.className) $menu.addClass(options.className);
    if (options.theme && options.theme !== 'auto') $menu.attr('data-theme', options.theme);

    (options.data || []).forEach((item, index) => {
      $menu.append(makeMenuItem(item, options, fieldNames, [index]));
    });
    return $menu;
  }

  constructor(options) {
    super(options);
    if (this.options.target) {
      this.options.$target = $(this.options.target);
      this.options.elem = null;
    }
  }

  render() {
    const options = this.options;
    this.$hostElem = (
      options.$target?.length ? options.$target : options.$elem
    )?.first();

    if (this.$hostElem?.length) {
      // Keep the original host in Component options so destroy/reload can
      // always clear the instance marker from the element that was rendered.
      options.$elem = this.$hostElem;
    }

    if (Array.isArray(options.data)) {
      this.#mountGeneratedMenu(Menu.generate(options));
    } else {
      this.$menu = this.$hostElem;
    }

    if (!this.$menu?.length) return;
    this.#applyMenuState();
    this.#events();
  }

  reload(options) {
    return super.reload(options);
  }

  refresh() {
    if (Array.isArray(this.options.data)) {
      this.#mountGeneratedMenu(Menu.generate(this.options));
    }
    this.#applyMenuState();
    this.#events();
    return this;
  }

  expand() {
    this.options.collapsed = false;
    this.$menu?.removeClass('menu-xs');
    this.#applyMenuSize();
    this.expandSubmenus();
    return this;
  }

  collapse() {
    this.options.collapsed = true;
    this.$menu?.addClass('menu-xs');
    this.collapseSubmenus();
    return this;
  }

  expandSubmenus() {
    this.$menu?.find('details').prop('open', true);
    return this;
  }

  collapseSubmenus() {
    this.$menu?.find('details').prop('open', false);
    return this;
  }

  #applyMenuSize() {
    const sizes = ['menu-xs', 'menu-sm', 'menu-md', 'menu-lg', 'menu-xl'];
    this.$menu?.removeClass(sizes.join(' '));
    const sizeClass = {
      xs: 'menu-xs',
      sm: 'menu-sm',
      md: 'menu-md',
      lg: 'menu-lg',
      xl: 'menu-xl',
    }[this.options.size];
    if (sizeClass) this.$menu?.addClass(sizeClass);
  }

  select(filter) {
    if (typeof filter !== 'function') return false;
    let selected = false;
    this.$menu?.find('li').each((index, elem) => {
      const $item = $(elem);
      const data = $item.data('item');
      if (!data || !filter($item, index) || data.disabled) return;
      this.$menu.find('.menu-active').removeClass('menu-active');
      $item.children('a,button').first().addClass('menu-active');
      $item.children('details').children('summary').first().addClass('menu-active');
      selected = true;
      return false;
    });
    return selected;
  }

  destroy() {
    this.$menu?.off(Menu.CONST.EVENT_NAMESPACE);
    super.destroy();
  }

  #mountGeneratedMenu($generated) {
    const $host = this.$hostElem;

    if ($host?.length && $host.is('ul')) {
      // Reuse an existing list as the daisyUI menu root, preserving its id
      // and Component instance attribute while replacing only its items.
      $host.addClass($generated.attr('class') || 'menu');
      $host.attr('data-lay-component', 'menu');
      if ($generated.attr('aria-label')) {
        $host.attr('aria-label', $generated.attr('aria-label'));
      }
      const theme = $generated.attr('data-theme');
      if (theme) $host.attr('data-theme', theme);
      else $host.removeAttr('data-theme');
      $host.empty().append($generated.children());
      this.$menu = $host;
      return;
    }

    if ($host?.length) {
      $host.empty().append($generated);
      this.$menu = $generated;
      return;
    }

    this.$menu = $generated;
  }

  #applyMenuState() {
    const options = this.options;
    const $menu = this.$menu;
    if (!$menu?.length) return;
    $menu.addClass('menu').attr('data-lay-component', 'menu');
    $menu.toggleClass('menu-horizontal', options.mode === 'horizontal');
    $menu.toggleClass('w-full', options.mode !== 'horizontal');
    const sizeClasses = ['menu-xs', 'menu-sm', 'menu-md', 'menu-lg', 'menu-xl'];
    $menu.removeClass(sizeClasses.join(' '));
    const sizeClass = {
      xs: 'menu-xs',
      sm: 'menu-sm',
      md: 'menu-md',
      lg: 'menu-lg',
      xl: 'menu-xl',
    }[options.size];
    if (options.collapsed) $menu.addClass('menu-xs');
    else if (sizeClass) $menu.addClass(sizeClass);
    if (options.theme && options.theme !== 'auto') $menu.attr('data-theme', options.theme);
    else $menu.removeAttr('data-theme');
    if (options.accordion) {
      $menu.find('details').each((_, elem) => {
        const path = String($(elem).closest('li').attr('data-menu-index') || '');
        const parentPath = path.includes('.')
          ? path.slice(0, path.lastIndexOf('.')).replace(/\./g, '-')
          : 'root';
        $(elem).attr('name', 'menu-' + options.id + '-' + parentPath);
      });
    } else {
      $menu.find('details').removeAttr('name');
    }
  }

  #events() {
    const options = this.options;
    const $menu = this.$menu;
    const namespace = Menu.CONST.EVENT_NAMESPACE;
    if (!$menu?.length) return;
    $menu.off(namespace);
    $menu.on('click' + namespace, 'li > a, li > button', (event) => {
      const $control = $(event.currentTarget);
      const $item = $control.closest('li');
      const item = $item.data('item') || {};
      if (item.disabled || $control.attr('aria-disabled') === 'true') {
        event.preventDefault();
        return;
      }
      $menu.find('.menu-active').removeClass('menu-active');
      $control.addClass('menu-active');
      const params = { instance: this, options, item, $item, e: event };
      const result = options.onClick?.(params);
      lay.event.call($item[0], 'menu', 'click(' + $menu.attr('lay-filter') + ')', params);
      if (result === false) event.preventDefault();
    });
  }
}

export { Menu as menu };
