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
    elem: '.lay-collapse',
    accordion: false,
  };

  render() {
    const { $elem, accordion, id } = this.options;
    const groupName = 'layui-collapse-' + id;

    $elem.children('.lay-collapse-item').each((index, item) => {
      const $item = $(item);
      const $title = $item.children('.lay-collapse-title').first();
      const $content = $item.children('.lay-collapse-content').first();
      if (!$title.length || !$content.length) return;

      const isOpen = !$content.is(':hidden');
      const $details = $('<details class="collapse collapse-arrow">')
        .prop('open', isOpen);
      if (accordion) $details.attr('name', groupName);

      const $summary = $('<summary class="collapse-title">')
        .append($title.contents());
      const $body = $('<div class="collapse-content">')
        .append($content.contents());

      $details.append($summary, $body);
      $item.replaceWith($details);

      $details.on('toggle' + Collapse.CONST.EVENT_NAMESPACE, () => {
        lay.event.call($details[0], Collapse.componentName, 'click(' + $elem.attr('lay-filter') + ')', {
          title: $summary,
          content: $body,
          show: $details.prop('open'),
        });
      });
    });
  }
}

export { Collapse as collapse };
