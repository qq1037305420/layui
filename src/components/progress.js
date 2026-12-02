/**
 * progress
 * Native HTML progress with daisyUI styling.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const normalizePercent = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(100, Math.max(0, number));
};

export class Progress extends Component {
  static componentName = 'progress';

  static options = {
    elem: '[data-lay-component="progress"]',
    percent: 0,
    showPercent: false,
    color: '',
    railColor: '',
    size: 'md',
  };

  static {
    this.delegateInstanceMethods(['setValue']);
  }

  render() {
    const { percent, showPercent, color, railColor, size } = this.options;
    const value = normalizePercent(percent);
    const progress = $('<progress class="progress w-full" max="100">')
      .val(value)
      .attr('aria-label', 'Progress')
      .attr('aria-valuemin', 0)
      .attr('aria-valuemax', 100)
      .attr('aria-valuenow', value);

    const colorVariants = new Set([
      'primary', 'secondary', 'accent', 'neutral',
      'info', 'success', 'warning', 'error',
    ]);
    if (colorVariants.has(color)) {
      progress.addClass('progress-' + color);
    } else if (color) {
      progress.css('color', color);
    }

    const sizeClasses = {
      xs: 'h-1',
      sm: 'h-1.5',
      md: 'h-2',
      lg: 'h-3',
      xl: 'h-4',
    };
    progress.addClass(sizeClasses[size] || sizeClasses.md);
    if (railColor) progress.css('background-color', railColor);

    this.$progressBar = progress;
    this.$progressInfo = showPercent
      ? $('<output class="text-sm opacity-70">').text(value + '%')
      : null;

    this.options.$elem.empty().append(progress);
    if (this.$progressInfo) this.options.$elem.append(this.$progressInfo);
  }

  setValue(value) {
    const percent = normalizePercent(value);
    this.options.percent = percent;
    this.options.$elem.attr('data-lay-percent', percent);
    this.$progressBar?.val(percent).attr('aria-valuenow', percent);
    this.$progressInfo?.text(percent + '%');
  }
}

export { Progress as progress };
