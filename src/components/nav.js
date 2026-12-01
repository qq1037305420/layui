/**
 * nav
 * Native semantic navigation menus using daisyUI.
 *
 * The component is retained as a compatibility entry point. New navigation
 * DOM uses the same native menu semantics as the menu component.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';
import { menu } from './menu.js';

const readChildren = ($list) => {
  const result = [];
  $list.children('li').each((_, elem) => {
    const $item = $(elem);
    const $link = $item.children('a,button').first();
    const $sub = $item.children('ul,.lay-nav-child').first();

    if (!$link.length) {
      if ($item.is('hr')) result.push({ type: '-' });
      return;
    }

    const item = {
      title:
        $link.clone().children().remove().end().text().trim() ||
        $link.text().trim(),
      href: $link.attr('href'),
      target: $link.attr('target'),
      disabled: $item.attr('aria-disabled') === 'true',
    };
    if ($sub.length) item.children = readChildren($sub);
    result.push(item);
  });
  return result;
};

export class Nav extends Component {
  static componentName = 'nav';

  static options = {
    elem: '[data-lay-component="nav"]',
    mode: 'horizontal',
    data: null,
  };

  render() {
    const options = this.options;
    const $host = options.$elem;
    const sourceList = $host.children('ul').first();
    const sourceItems = sourceList.length
      ? readChildren(sourceList)
      : $host
          .children('a,li')
          .map((_, elem) => {
            const $link = $(elem).is('a')
              ? $(elem)
              : $(elem).children('a').first();
            if (!$link.length) return null;
            return {
              title:
                $link.clone().children().remove().end().text().trim() ||
                $link.text().trim(),
              href: $link.attr('href'),
              target: $link.attr('target'),
            };
          })
          .get()
          .filter(Boolean);

    const data = Array.isArray(options.data) ? options.data : sourceItems;
    const mode = $host.is('[lay-tree],[data-mode="vertical"]')
      ? 'vertical'
      : options.mode;
    const $menu = menu.generate({
      ...options,
      data,
      mode,
      submenuMode: 'inline',
      ariaLabel: options.ariaLabel || 'Primary navigation',
    });
    $menu.attr('data-lay-component', 'nav');
    $host.empty().attr('data-lay-component', 'nav').append($menu);

    const namespace = Nav.CONST.EVENT_NAMESPACE;
    $host.off(namespace).on('click' + namespace, '.menu a', (event) => {
      const $link = $(event.currentTarget);
      const $item = $link.closest('li');
      const data = $item.data('item') || {};
      $menu.find('.menu-active').removeClass('menu-active');
      $link.addClass('menu-active');

      lay.event.call(
        $link[0],
        Nav.componentName,
        'click(' + $host.attr('lay-filter') + ')',
        $link,
      );
      if (data.disabled) event.preventDefault();
    });
  }
}

export { Nav as nav };
