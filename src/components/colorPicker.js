/**
 * colorPicker
 * Native color input, optional alpha range and preset swatches styled by daisyUI.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const toHex = (value) => {
  if (!value) return '#000000';
  const trimmed = String(value).trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    return (
      '#' +
      trimmed
        .slice(1)
        .split('')
        .map((char) => char + char)
        .join('')
    );
  }

  const numbers = trimmed.match(/[0-9.]+/g)?.map(Number) || [];
  if (numbers.length >= 3) {
    return (
      '#' +
      numbers
        .slice(0, 3)
        .map((number) =>
          Math.round(Math.max(0, Math.min(255, number)))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  return '#000000';
};

const rgbFromHex = (hex) => {
  const normalized = toHex(hex).slice(1);
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
};

export class ColorPicker extends Component {
  static componentName = 'colorPicker';

  static options = {
    elem: '[data-lay-component="colorPicker"]',
    color: '',
    size: 'md',
    alpha: false,
    format: 'hex',
    predefine: false,
    colors: [
      '#16baaa',
      '#16b777',
      '#1E9FFF',
      '#FF5722',
      '#FFB800',
      '#01AAED',
      '#999999',
      '#cc0000',
      '#ff8c00',
      '#ffd700',
      '#90ee90',
      '#00ced1',
      '#1e90ff',
      '#c71585',
      '#393D49',
    ],
  };

  static {
    this.delegateInstanceMethods(['setValue', 'getValue']);
  }

  constructor(options) {
    super(options);
    this.overrideArrayOptions(options);
  }

  render() {
    const options = this.options;
    this.color = options.color || '#000000';
    this.alphaValue = 1;

    const $root = $('<div class="lay-color-picker-native grid gap-2">').attr(
      'data-lay-component',
      'colorPicker',
    );
    this.$nativeHost = options.$elem.is('input') ? options.$elem : null;
    if (this.$nativeHost?.length) options.$elem.after($root);
    const $controlRow = $('<div class="flex flex-wrap items-center gap-2">');
    this.$colorInput =
      this.$nativeHost ||
      $('<input type="color" class="input input-bordered w-16 p-1">');
    this.$colorInput
      .attr('type', 'color')
      .addClass('input input-bordered w-16 p-1')
      .val(toHex(this.color))
      .attr('aria-label', options.ariaLabel || 'Choose color');
    this.$textInput = $(
      '<input type="text" class="input input-bordered flex-1 min-w-32">',
    )
      .val(this.color)
      .attr('aria-label', 'Color value');

    $controlRow.append(this.$colorInput, this.$textInput);
    $root.append($controlRow);

    this.$alphaInput = null;
    if (options.alpha) {
      const $alphaRow = $('<label class="form-control gap-1">');
      $alphaRow.append(
        $('<span class="label-text">').text(options.alphaLabel || 'Opacity'),
      );
      this.$alphaInput = $(
        '<input type="range" class="range range-primary" min="0" max="1" step="0.01">',
      ).val(1);
      $alphaRow.append(this.$alphaInput);
      $root.append($alphaRow);
    }

    if (options.predefine && Array.isArray(options.colors)) {
      const $presets = $(
        '<div class="flex flex-wrap gap-2" role="group" aria-label="Preset colors">',
      );
      options.colors.forEach((color) => {
        $(
          '<button type="button" class="btn btn-square btn-sm border border-base-300">',
        )
          .css('background-color', color)
          .attr('aria-label', 'Use color ' + color)
          .attr('title', color)
          .on('click', () => this.setValue(color))
          .appendTo($presets);
      });
      $root.append($presets);
      this.$presets = $presets;
    }

    if (options.showButtons) {
      const $actions = $('<div class="flex gap-2">');
      $('<button type="button" class="btn btn-ghost btn-sm">')
        .text(options.clearText || 'Clear')
        .on('click', () => this.setValue(''))
        .appendTo($actions);
      $('<button type="button" class="btn btn-primary btn-sm">')
        .text(options.confirmText || 'Confirm')
        .on('click', () => this.#emit('confirm'))
        .appendTo($actions);
      $root.append($actions);
    }

    if (!this.$nativeHost?.length) {
      options.$elem.empty().append($root);
    }
    options.$elem.attr('data-lay-component', 'colorPicker');
    this.$root = $root;
    this.#bindEvents();
  }

  getValue() {
    return this.color;
  }

  setValue(value) {
    this.color = value || '';
    const hex = toHex(this.color);
    this.$colorInput?.val(hex);
    this.$textInput?.val(this.color);
    this.#emit('setValue');
    return this;
  }

  destroy() {
    if (this.$nativeHost?.length && this.$root?.length) {
      this.$root.before(this.$nativeHost);
    }
    this.$root?.remove();
    super.destroy();
  }

  #bindEvents() {
    const namespace = ColorPicker.CONST.EVENT_NAMESPACE;
    this.$root.off(namespace);

    this.$colorInput.on('input' + namespace, () => {
      this.color = this.$colorInput.val();
      this.$textInput.val(this.#formattedValue());
      this.#emit('input');
    });

    this.$textInput.on('change' + namespace, () => {
      const value = this.$textInput.val().trim();
      if (!value) {
        this.color = '';
        this.#emit('change');
        return;
      }
      if (typeof CSS !== 'undefined' && !CSS.supports('color', value)) {
        this.$textInput.addClass('input-error');
        return;
      }
      this.$textInput.removeClass('input-error');
      this.color = value;
      this.$colorInput.val(toHex(value));
      this.#emit('change');
    });

    this.$alphaInput?.on('input' + namespace, () => {
      this.alphaValue = Number(this.$alphaInput.val());
      this.$textInput.val(this.#formattedValue());
      this.#emit('input');
    });
  }

  #formattedValue() {
    if (!this.color) return '';
    if (this.options.format === 'rgb' || this.options.alpha) {
      const rgb = rgbFromHex(this.color);
      return this.options.alpha
        ? 'rgba(' +
            rgb.r +
            ', ' +
            rgb.g +
            ', ' +
            rgb.b +
            ', ' +
            this.alphaValue +
            ')'
        : 'rgb(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')';
    }
    return toHex(this.color).toUpperCase();
  }

  #emit(source) {
    const options = this.options;
    const params = {
      instance: this,
      options,
      color: this.#formattedValue(),
      value: this.color,
      source,
    };
    options.onChange?.(params);
    options.done?.(params);
    lay.event.call(
      options.$elem[0],
      ColorPicker.componentName,
      'change(' + (options.filter || options.id) + ')',
      params,
    );
  }
}

export { ColorPicker as colorPicker };
