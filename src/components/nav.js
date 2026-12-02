/**
 * nav
 * Semantic navigation menus using daisyUI.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';
import { menu } from './menu.js';

const readChildren = ($list) => {
  const result = [];
  $list.children('li').each((_, elem) => {
    const $item = $(elem);
    const $nativeDetails = $item.children('details').first();
    const $summary = $nativeDetails.children('summary').first();
    const $control = $item.children('a,button').first();
    const $link = $control.length ? $control : $summary;
    const $sub = $nativeDetails.children('ul,menu').first().length
      ? $nativeDetails.children('ul,menu').first()
      : $item.children('ul,menu').first();

    if (!$link.length) {
      const $title = $item.hasClass('menu-title') ? $item : $item.children('.menu-title').first();
      if ($title.length) {
        result.push({ type: 'group', title: $title.text().trim() });
      } else if ($item.is(':empty')) {
        // daisyUI represents a menu separator as an empty list item.
        result.push({ type: '-' });
      }
      return;
    }

    const $titleSource = $summary.length && $control.length
      ? $summary
      : $link;
    const item = {
      title:
        $titleSource.clone().children().remove().end().text().trim() ||
        $titleSource.text().trim(),
      href: $control.attr('href') || $link.attr('href'),
      target: $control.attr('target') || $link.attr('target'),
      disabled:
        $item.hasClass('menu-disabled') ||
        $item.hasClass('disabled') ||
        $item.is('[disabled]') ||
        $item.attr('aria-disabled') === 'true' ||
        $link.is(':disabled') ||
        $link.attr('aria-disabled') === 'true',
    };
    if ($sub.length) item.children = readChildren($sub);
    result.push(item);
  });
  return result;
};

export class Nav extends Component {
  static componentName = 'nav';
  static options = { elem: '[data-lay-component="nav"]', mode: 'horizontal', data: null };

  render() {
    const options = this.options;
    const $host = options.$elem;
    const hostIsList = $host.is('ul,menu');
    const sourceList = hostIsList ? $host : $host.children('ul,menu').first();
    const sourceItems = sourceList.length
      ? readChildren(sourceList)
      : $host.children('a,li').map((_, elem) => {
          const $link = $(elem).is('a') ? $(elem) : $(elem).children('a').first();
          if (!$link.length) return null;
          return {
            title: $link.clone().children().remove().end().text().trim() || $link.text().trim(),
            href: $link.attr('href'),
            target: $link.attr('target'),
          };
        }).get().filter(Boolean);

    const data = Array.isArray(options.data) ? options.data : sourceItems;
    const mode = $host.is('[lay-tree],[data-mode="vertical"]') ? 'vertical' : options.mode;
    const $generated = menu.generate({
      ...options,
      data,
      mode,
      submenuMode: 'inline',
      ariaLabel: options.ariaLabel || 'Primary navigation',
    });
    let $menu = $generated;

    if (hostIsList) {
      // Keep an existing daisyUI <ul class="menu"> as the root list instead
      // of nesting a second <ul> inside it.
      $host.addClass($generated.attr('class') || 'menu');
      if ($generated.attr('aria-label')) {
        $host.attr('aria-label', $generated.attr('aria-label'));
      }
      const theme = $generated.attr('data-theme');
      if (theme) $host.attr('data-theme', theme);
      else $host.removeAttr('data-theme');
      $host.empty().append($generated.children());
      $menu = $host;
    } else {
      $host.empty().append($generated);
    }
    $host.attr('data-lay-component', 'nav');

    const namespace = Nav.CONST.EVENT_NAMESPACE;
    $host.off(namespace).on('click' + namespace, 'a, button', (event) => {
      const $link = $(event.currentTarget);
      const $item = $link.closest('li');
      const item = $item.data('item') || {};
      if (item.disabled) {
        event.preventDefault();
        return;
      }
      $menu.find('.menu-active').removeClass('menu-active');
      $link.addClass('menu-active');
      const params = { instance: this, options, item, $item, e: event };
      const result = options.onClick?.(params);
      lay.event.call($link[0], Nav.componentName, 'click(' + $host.attr('lay-filter') + ')', params);
      if (result === false) event.preventDefault();
    });
  }
}

export { Nav as nav };
