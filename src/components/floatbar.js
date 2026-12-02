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
      ELEM: 'fab',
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

    // DaisyUI FAB owns fixed positioning, stacking and focus-within actions.
    const $rail = $('<div class="fab" data-component-floatbar>')
      .attr('aria-label', options.ariaLabel || 'Quick actions')
      .attr(this.constructor.CONST.ATTR_ID, options.id);

    if (options.css) $rail.attr('style', options.css);

    // daisyUI's FAB trigger is a focusable div (not a button) because
    // Safari does not reliably focus buttons for the :focus-within speed dial.
    const $trigger = $('<div tabindex="0" role="button" class="btn btn-lg btn-circle btn-primary">')
      .attr('aria-label', options.triggerLabel || 'Quick actions')
      .attr('aria-haspopup', 'true')
      .text(options.triggerContent || '⋮')
      .on('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          $trigger.trigger('click');
        }
      });
    $rail.append($trigger);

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
