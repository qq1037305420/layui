/**
 * rate
 * Native radio group styled with daisyUI rating masks.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Rate extends Component {
  static componentName = 'rate';

  static options = {
    length: 5,
    value: 0,
    half: false,
    text: false,
    readonly: false,
    theme: '',
  };

  static {
    this.delegateInstanceMethods(['setValue']);
  }

  render() {
    const options = this.options;
    const length = Math.max(1, Math.floor(Number(options.length) || 5));
    const step = options.half ? 0.5 : 1;
    const maxValue = length;
    let value = Math.max(0, Math.min(maxValue, Number(options.value) || 0));
    value = Math.round(value / step) * step;
    options.value = value;

    const groupName = 'rating-' + options.id;
    const $rating = $('<div class="rating">')
      .toggleClass('rating-half', Boolean(options.half))
      .attr('role', 'radiogroup');
    if (options.theme) {
      const semanticColors = new Set([
        'primary', 'secondary', 'accent', 'neutral',
        'info', 'success', 'warning', 'error',
      ]);
      const themeColor = semanticColors.has(options.theme)
        ? 'var(--color-' + options.theme + ')'
        : options.theme;
      $rating.css('--color-base-content', themeColor);
    }

    const maxSteps = Math.round(length / step);

    const $clearRating = $('<input type="radio" class="rating-hidden hidden">')
      .attr('name', groupName)
      .val(0)
      .attr('aria-label', 'Clear rating')
      .prop('checked', value === 0)
      .prop('disabled', Boolean(options.readonly))
      .on('change', () => {
        options.value = 0;
        this.#updateText(0);
        options.choose?.(0);
      });
    $rating.append($clearRating);

    for (let index = 1; index <= maxSteps; index++) {
      const score = Number((index * step).toFixed(1));
      const halfClass = options.half
        ? index % 2
          ? ' mask-half-1'
          : ' mask-half-2'
        : '';
      const input = $('<input type="radio" class="mask mask-star-2">')
        .addClass(halfClass.trim())
        .attr('name', groupName)
        .attr('value', score)
        .attr('aria-label', score + ' star' + (score === 1 ? '' : 's'))
        .prop('checked', score === value)
        .prop('disabled', Boolean(options.readonly));

      input.on('change', () => {
        options.value = score;
        this.#updateText(score);
        options.choose?.(score);
      });
      $rating.append(input);
    }

    this.$rootElem = $rating;
    this.$textElem = $('<output class="text-sm opacity-70 ms-2">');
    if (options.text) {
      this.$textElem.text(options.setText?.(value) ?? value);
    }

    options.$elem.empty().append($rating);
    if (options.text) options.$elem.append(this.$textElem);
  }

  #updateText(value) {
    if (this.options.text) {
      this.$textElem.text(this.options.setText?.(value) ?? value);
    }
  }

  setValue(value) {
    this.options.value = value;
    this.render();
  }
}

export { Rate as rate };
