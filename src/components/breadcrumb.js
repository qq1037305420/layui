/**
 * breadcrumb
 * Native semantic breadcrumb list styled by daisyUI.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Breadcrumb extends Component {
  static componentName = 'breadcrumb';

  static options = {
    elem: '.lay-breadcrumb',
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
      .empty()
      .addClass('breadcrumbs')
      .attr('aria-label', 'Breadcrumb')
      .append($list)
      .css('--breadcrumbs-separator', JSON.stringify(this.options.separator || '/'));
  }
}

export { Breadcrumb as breadcrumb };
