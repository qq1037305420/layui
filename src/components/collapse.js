/**
 * collapse
 * Native details/summary disclosure panels with daisyUI classes.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Collapse extends Component {
  static componentName = 'collapse';

  static options = {
    elem: '[data-lay-component="collapse"]',
    accordion: false,
    data: null,
  };

  render() {
    const options = this.options;
    const $root = options.$elem;
    $root.attr('data-lay-component', 'collapse');

    if (Array.isArray(options.data)) {
      const $items = options.data.map((item) => {
        const $details = $('<details class="collapse collapse-arrow">')
          .prop('open', Boolean(item.open));
        const $summary = $('<summary class="collapse-title">').text(item.title || '');
        const $content = $('<div class="collapse-content">').html(item.content || '');
        if (item.disabled) $details.attr('aria-disabled', 'true');
        $details.append($summary, $content);
        return $details;
      });
      $root.empty().append($items);
    } else {
      $root.children('details').each((_, elem) => {
        const $details = $(elem).addClass('collapse collapse-arrow');
        $details.children('summary').first().addClass('collapse-title');
        $details.children(':not(summary)').addClass('collapse-content');
      });
    }

    if (options.accordion) {
      $root.children('details').attr('name', 'layui-collapse-' + options.id);
    } else {
      $root.children('details').removeAttr('name');
    }

    const namespace = Collapse.CONST.EVENT_NAMESPACE;
    $root.off(namespace).on('toggle' + namespace, 'details', (event) => {
      const $details = $(event.currentTarget);
      lay.event.call(
        $details[0],
        Collapse.componentName,
        'click(' + $root.attr('lay-filter') + ')',
        {
          title: $details.children('summary'),
          content: $details.children('.collapse-content'),
          show: $details.prop('open'),
        },
      );
    });
  }
}

export { Collapse as collapse };
