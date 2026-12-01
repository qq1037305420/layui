/**
 * floatbar
 * Floating action rail composed from native buttons and daisyUI.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Floatbar extends Component {
  static componentName = 'floatbar';

  static options = {
    target: null,
    bars: [],
    showDefaultBar: true,
    scrollThreshold: 160,
  };

  static get CONST() {
    return {
      ...super.CONST,
      ELEM: 'fixed right-4 bottom-6 z-[60] flex flex-col gap-2',
    };
  }

  render() {
    const options = this.options;
    const target = options.target || options.elem || 'body';
    const $target = $(target);
    const $scroll = options.scroll
      ? $(options.scroll)
      : $(target === 'body' ? window : $target);
    const bars = [...(options.bars || [])];

    if (options.showDefaultBar && !bars.some((item) => item.type === 'top')) {
      bars.push({ type: 'top', icon: '↑', label: 'Back to top' });
    }

    const $rail = $('<aside class="fixed right-4 bottom-6 z-[60] flex flex-col gap-2" data-component-floatbar>')
      .attr('aria-label', options.ariaLabel || 'Quick actions')
      .attr(this.constructor.CONST.ATTR_ID, options.id);

    if (options.css) $rail.attr('style', options.css);

    let $topButton;
    bars.forEach((item) => {
      const $button = $(
        '<button type="button" class="btn btn-circle btn-primary">',
      )
        .attr('data-type', item.type || 'action')
        .attr('aria-label', item.label || item.title || item.type || 'Action');

      if (item.content !== undefined) {
        $button.html(item.content);
      } else if (item.icon && item.icon !== 'lay-icon-top') {
        $button.text(item.icon);
      } else if (item.type === 'top') {
        $button.text('↑');
      } else {
        $button.text(item.label || '•');
      }

      if (item.style) $button.attr('style', item.style);
      $button.on('click', (event) => {
        if (item.type === 'top') {
          const target = $scroll[0];
          target?.scrollTo?.({ top: 0, behavior: 'smooth' });
        }
        options.on?.[item.type]?.call($button[0], item.type, event);
        options.onClick?.({ instance: this, options, item, event });
        lay.event.call($button[0], 'floatbar', 'click(' + item.type + ')', {
          item,
          options,
          instance: this,
          event,
        });
      });

      if (item.type === 'top') $topButton = $button;
      $rail.append($button);
    });

    $target.find('[data-component-floatbar]').remove();
    $target.append($rail);
    this.$rootElem = $rail;

    if (this.scrollHandler) {
      this.$scroll?.off(
        'scroll' + this.constructor.CONST.EVENT_NAMESPACE,
        this.scrollHandler,
      );
    }
    this.$scroll = $scroll;

    this.scrollHandler = () => {
      const visible = $scroll.scrollTop() >= Number(options.scrollThreshold);
      $topButton?.prop('hidden', !visible);
    };

    if ($topButton) {
      $topButton.prop(
        'hidden',
        $scroll.scrollTop() < Number(options.scrollThreshold),
      );
      $scroll.on(
        'scroll' + this.constructor.CONST.EVENT_NAMESPACE,
        this.scrollHandler,
      );
    }
  }

  destroy() {
    if (this.scrollHandler) {
      this.$scroll?.off(
        'scroll' + this.constructor.CONST.EVENT_NAMESPACE,
        this.scrollHandler,
      );
    }
    this.scrollHandler = null;
    this.$scroll = null;
    this.$rootElem?.remove();
    super.destroy();
  }
}

export { Floatbar as floatbar };
