/**
 * breadcrumb
 * Native semantic breadcrumb list styled by daisyUI.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Breadcrumb extends Component {
  static componentName = 'breadcrumb';

  static options = {
    elem: '[data-lay-component="breadcrumb"]',
    separator: '/',
  };

  render() {
    const { $elem } = this.options;
    const $existing = $elem.children('ul').children('li');
    const $links = $existing.length
      ? $existing.children('a, [data-breadcrumb-item]')
      : $elem.children('a, [data-breadcrumb-item]');
    const $list = $('<ul>');

    $links.each((index, elem) => {
      const $item = $('<li>');
      if (index > 0) {
        $item
          .attr('data-separator', String(this.options.separator || '/'))
          .addClass(
            'before:content-[attr(data-separator)] before:rotate-0 before:border-0 before:h-auto before:w-auto before:bg-transparent before:opacity-60',
          );
      }
      const $link = $(elem).detach();
      if (index === $links.length - 1) {
        $link.attr('aria-current', 'page');
      } else {
        $link.removeAttr('aria-current');
      }
      $item.append($link);
      $list.append($item);
    });

    $elem
      .attr('data-lay-component', 'breadcrumb')
      .empty()
      .addClass('breadcrumbs')
      .attr('aria-label', 'Breadcrumb')
      .append($list);
  }
}

export { Breadcrumb as breadcrumb };
