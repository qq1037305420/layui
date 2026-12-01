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
    const { percent, showPercent, color, size } = this.options;
    const value = normalizePercent(percent);
    const progress = $('<progress class="progress progress-primary" max="100">')
      .val(value)
      .attr('aria-label', 'Progress')
      .attr('aria-valuemin', 0)
      .attr('aria-valuemax', 100)
      .attr('aria-valuenow', value);

    if (['xs', 'sm', 'md', 'lg', 'xl'].includes(size)) {
      progress.addClass('progress-' + size);
    }
    if (color) progress.css('color', color);

    this.$progressBar = progress;
    this.$progressInfo = showPercent
      ? $('<output class="label-text-alt text-sm">').text(value + '%')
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
