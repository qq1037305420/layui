/**
 * slider
 * Native range inputs styled with daisyUI.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, Number(value) || 0));

export class Slider extends Component {
  static componentName = 'slider';

  static options = {
    type: 'default',
    min: 0,
    max: 100,
    value: 0,
    step: 1,
    showstep: false,
    tips: true,
    tipsAlways: false,
    input: false,
    range: false,
    height: 200,
    disabled: false,
    theme: '',
  };

  static {
    this.delegateInstanceMethods(['setValue']);
  }

  render() {
    const options = this.options;
    const min = Number(options.min);
    const max = Math.max(min + Number(options.step || 1), Number(options.max));
    const step = Number(options.step) > 0 ? Number(options.step) : 1;

    options.min = min;
    options.max = max;
    options.step = step;

    if (options.range) {
      const initial = Array.isArray(options.value)
        ? options.value
        : [min, options.value];
      options.value = [
        clamp(Math.min(...initial), min, max),
        clamp(Math.max(...initial), min, max),
      ];
    } else {
      options.value = clamp(
        Array.isArray(options.value) ? options.value[0] : options.value,
        min,
        max,
      );
    }

    const $root = $('<div class="flex items-center gap-3">').attr(
      'data-orientation',
      options.type === 'vertical' ? 'vertical' : 'horizontal',
    );
    if (options.type === 'vertical') {
      $root.addClass('flex-col').css({ height: Number(options.height) + 'px' });
    }

    this.$rangeInputs = [];
    const values = options.range ? options.value : [options.value];

    values.forEach((value, index) => {
      const $range = $('<input type="range" class="range range-primary">')
        .attr({ min, max, step })
        .val(value)
        .prop('disabled', Boolean(options.disabled))
        .attr(
          'aria-label',
          options.range ? (index === 0 ? 'Minimum' : 'Maximum') : 'Value',
        );

      if (options.type === 'vertical') {
        $range.addClass('range-vertical').css('height', Number(options.height) + 'px');
      }

      if (options.theme) {
        const colorVariants = [
          'primary', 'secondary', 'accent', 'neutral',
          'info', 'success', 'warning', 'error',
        ];
        if (colorVariants.includes(options.theme)) {
          $range.removeClass(colorVariants.map((name) => 'range-' + name).join(' '));
          $range.addClass('range-' + options.theme);
        } else {
          $range.removeClass('range-primary').css({
            color: options.theme,
            '--range-progress': options.theme,
          });
        }
      }

      $range.on('input', () => this.#syncFromControls(false));
      $range.on('change', () => this.#syncFromControls(true));
      this.$rangeInputs.push($range);
      $root.append($range);
    });

    this.$valueOutput = $('<output class="whitespace-nowrap">');
    if (options.tips || options.tipsAlways) {
      $root.append(this.$valueOutput);
    }

    this.$numberInput = null;
    if (options.input && !options.range) {
      this.$numberInput = $(
        '<input type="number" class="input input-sm">',
      )
        .attr({ min, max, step })
        .val(options.value)
        .prop('disabled', Boolean(options.disabled))
        .on('input', () => {
          const rawValue = this.$numberInput.val();
          if (rawValue === '' || !Number.isFinite(Number(rawValue))) return;

          const value = clamp(rawValue, min, max);
          options.value = value;
          this.$rangeInputs[0]?.val(value);
          this.#updateOutput();
        })
        .on('change', () => {
          this.setValue(this.$numberInput.val());
          options.done?.({
            instance: this,
            options,
            value: options.value,
          });
        });
      $root.append(this.$numberInput);
    }

    if (options.showstep) {
      const $ticks = $('<datalist>');
      const count = Math.min(100, Math.floor((max - min) / step));
      for (let index = 0; index <= count; index++) {
        $('<option>')
          .val(min + index * step)
          .appendTo($ticks);
      }
      $ticks.attr('id', 'slider-ticks-' + options.id);
      this.$rangeInputs.forEach(($range) =>
        $range.attr('list', $ticks.attr('id')),
      );
      $root.append($ticks);
    }

    this.$rootElem = $root;
    options.$elem.empty().append($root);
    this.#updateOutput();
  }

  setValue(value, index = 0) {
    const options = this.options;
    if (options.range) {
      if (Array.isArray(value)) {
        options.value = [
          clamp(value[0], options.min, options.max),
          clamp(value[1], options.min, options.max),
        ].sort((a, b) => a - b);
      } else {
        const next = [...options.value];
        next[index ? 1 : 0] = clamp(value, options.min, options.max);
        options.value = next.sort((a, b) => a - b);
      }
    } else {
      options.value = clamp(value, options.min, options.max);
    }

    this.$rangeInputs?.forEach(($range, rangeIndex) => {
      $range.val(options.range ? options.value[rangeIndex] : options.value);
    });
    this.$numberInput?.val(options.value);
    this.#updateOutput();
    return this;
  }

  #syncFromControls(done) {
    const options = this.options;
    let value = this.$rangeInputs.map(($range) => Number($range.val()));

    if (options.range) {
      value = value.sort((a, b) => a - b);
      options.value = value;
      this.$rangeInputs[0].val(value[0]);
      this.$rangeInputs[1].val(value[1]);
    } else {
      options.value = value[0];
      this.$numberInput?.val(value[0]);
    }

    this.#updateOutput();
    if (done) {
      options.done?.({
        instance: this,
        options,
        value: options.value,
      });
    }
  }

  #updateOutput() {
    const value = Array.isArray(this.options.value)
      ? this.options.value.join(' – ')
      : String(this.options.value);
    this.$valueOutput?.text(value);
  }
}

export { Slider as slider };
