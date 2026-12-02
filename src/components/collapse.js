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
    this.#unbindToggleListeners();
    const options = this.options;
    const $root = options.$elem;
    $root.attr('data-lay-component', 'collapse');

    if (Array.isArray(options.data)) {
      const $items = options.data.map((item) => {
        const $details = $('<details class="collapse collapse-arrow">').prop(
          'open',
          Boolean(item.open),
        );
        const $summary = $('<summary class="collapse-title">').text(
          item.title || '',
        );
        const $content = $('<div class="collapse-content">').html(
          item.content || '',
        );
        if (item.disabled) {
          $details.attr('aria-disabled', 'true');
          $summary
            .attr({ 'aria-disabled': 'true', tabindex: '-1' })
            .addClass('cursor-not-allowed opacity-50')
            .on('click', (event) => event.preventDefault());
        }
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
      $root.children('details').attr('name', 'collapse-' + options.id);
    } else {
      $root.children('details').removeAttr('name');
    }

    this.$root = $root;
    this.toggleListeners = [];
    $root.find('details').each((_, elem) => {
      const listener = () => {
        const $details = $(elem);
        lay.event.call(
          elem,
          Collapse.componentName,
          'click(' + $root.attr('lay-filter') + ')',
          {
            title: $details.children('summary'),
            content: $details.children('.collapse-content'),
            show: $details.prop('open'),
          },
        );
      };
      elem.addEventListener('toggle', listener);
      this.toggleListeners.push({ elem, listener });
    });
  }

  destroy() {
    this.#unbindToggleListeners();
    super.destroy();
  }

  #unbindToggleListeners() {
    (this.toggleListeners || []).forEach(({ elem, listener }) => {
      elem.removeEventListener('toggle', listener);
    });
    this.toggleListeners = [];
  }
}

export { Collapse as collapse };
