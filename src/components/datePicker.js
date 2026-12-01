/**
 * datePicker
 * Native date/time inputs styled with daisyUI.
 *
 * The browser owns the calendar, keyboard support, locale and date parsing.
 * Layui retains its configuration, value callback and utility API; the old
 * custom calendar grid and its legacy popup markup are intentionally removed.
 */
import { lay } from '../core/lay.js';
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const DEFAULT_FORMATS = {
  year: 'yyyy',
  month: 'yyyy-MM',
  date: 'yyyy-MM-dd',
  time: 'HH:mm:ss',
  datetime: "yyyy-MM-dd'T'HH:mm",
};

const INPUT_TYPES = {
  year: 'number',
  month: 'month',
  date: 'date',
  time: 'time',
  datetime: 'datetime-local',
};

const pad = (value, length = 2) => String(value).padStart(length, '0');

const parseDate = (value) => {
  if (value instanceof Date) return new Date(value.getTime());
  if (!value) return null;

  if (typeof value === 'string') {
    const parsed = new Date(value.replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) return parsed;

    const parts = value.match(/\d+/g)?.map(Number) || [];
    if (parts.length) {
      const [year, month = 1, day = 1, hours = 0, minutes = 0, seconds = 0] =
        parts;
      const date = new Date(year, month - 1, day, hours, minutes, seconds);
      return Number.isNaN(date.getTime()) ? null : date;
    }
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
};

const toInputValue = (value, type) => {
  const date = parseDate(value, type);
  if (!date) return '';
  switch (type) {
    case 'year':
      return String(date.getFullYear());
    case 'month':
      return date.getFullYear() + '-' + pad(date.getMonth() + 1);
    case 'time':
      return (
        pad(date.getHours()) +
        ':' +
        pad(date.getMinutes()) +
        ':' +
        pad(date.getSeconds())
      );
    case 'datetime':
      return (
        date.getFullYear() +
        '-' +
        pad(date.getMonth() + 1) +
        '-' +
        pad(date.getDate()) +
        'T' +
        pad(date.getHours()) +
        ':' +
        pad(date.getMinutes())
      );
    default:
      return (
        date.getFullYear() +
        '-' +
        pad(date.getMonth() + 1) +
        '-' +
        pad(date.getDate())
      );
  }
};

const fromInputValue = (value, type) => {
  if (!value) return null;
  if (type === 'year') return new Date(Number(value), 0, 1);
  if (type === 'month') return new Date(value + '-01T00:00:00');
  if (type === 'time') return new Date('1970-01-01T' + value);
  return new Date(type === 'datetime' ? value : value + 'T00:00:00');
};

export class DatePicker extends Component {
  static componentName = 'datePicker';

  static options = {
    elem: '[data-lay-component="datePicker"]',
    type: 'date',
    range: false,
    rangeSeparator: ' ~ ',
    rangeLinked: false,
    format: '',
    value: null,
    autoFillValue: true,
    min: '1900-01-01',
    max: '2099-12-31',
    showBottom: true,
    showPreview: true,
    btns: ['clear', 'now', 'confirm'],
    autoConfirm: true,
    inline: false,
    lang: '',
    variant: 'default',
  };

  static {
    this.delegateInstanceMethods(['showMessage']);
  }

  static formatDateTime(dateTime = {}, format, monthOffset = 0) {
    if (!dateTime || !Object.keys(dateTime).length) return '';
    const pattern = format || DEFAULT_FORMATS.date;
    const date = {
      yyyy: dateTime.year,
      y: dateTime.year,
      MM: Number(dateTime.month) + monthOffset,
      M: Number(dateTime.month) + monthOffset,
      dd: dateTime.date,
      d: dateTime.date,
      HH: dateTime.hours,
      H: dateTime.hours,
      mm: dateTime.minutes,
      m: dateTime.minutes,
      ss: dateTime.seconds,
      s: dateTime.seconds,
    };
    return String(pattern).replace(
      /yyyy|y|MM|M|dd|d|HH|H|mm|m|ss|s/g,
      (token) => {
        const value = date[token];
        if (value === undefined) return token;
        return pad(value, token.length > 1 ? token.length : 1);
      },
    );
  }

  static getDaysInMonth(month, year) {
    const date = new Date();
    date.setFullYear(
      year || date.getFullYear(),
      month || date.getMonth() + 1,
      0,
    );
    return date.getDate();
  }

  constructor(options) {
    super(options);
    this.overrideArrayOptions(options);
  }

  render() {
    const options = this.options;
    const type = INPUT_TYPES[options.type] ? options.type : 'date';
    const inputType = INPUT_TYPES[type];
    const $host = options.$elem;
    const nativeHost = $host.is('input');

    this.$nativeHost = $host.is('input') ? $host : null;
    this.$root = $('<div class="flex flex-wrap items-center gap-2">').attr(
      'data-lay-component',
      'datePicker',
    );

    this.$inputs = [];
    const values = options.range
      ? Array.isArray(options.value)
        ? options.value
        : typeof options.value === 'string'
          ? options.value.split(options.rangeSeparator)
          : []
      : [options.value];

    const count = options.range ? 2 : 1;
    for (let index = 0; index < count; index++) {
      const $input =
        nativeHost && index === 0
          ? $host
          : $('<input class="input input-bordered w-full">');

      $input
        .attr('type', inputType)
        .attr('data-range-index', index)
        .attr(
          'aria-label',
          options.range
            ? index === 0
              ? 'Start date'
              : 'End date'
            : options.ariaLabel || 'Date and time',
        )
        .attr('min', options.min || null)
        .attr('max', options.max || null);

      if (type === 'year') {
        $input.attr('min', String(options.min || '1900').slice(0, 4));
        $input.attr('max', String(options.max || '2099').slice(0, 4));
      }

      const value = values[index];
      if (options.autoFillValue !== false && value) {
        $input.val(toInputValue(value, type));
      } else if (!nativeHost || index > 0) {
        $input.val('');
      }

      $input.addClass('input input-bordered');
      this.$inputs.push($input);
    }

    if (nativeHost) {
      $host.after(this.$root);
      this.$inputs.forEach(($input) => this.$root.append($input));
    } else {
      this.$inputs.forEach(($input) => this.$root.append($input));
      $host.empty().append(this.$root);
    }

    if (options.range) {
      this.$root.addClass('grid grid-cols-1 sm:grid-cols-2 gap-2');
    }

    this.$message = $('<output class="text-sm text-error" aria-live="polite">');
    if (options.showBottom) this.$root.append(this.$message);

    this.$actions = $('<div class="flex flex-wrap gap-2">');
    const buttonList =
      options.showBottom && Array.isArray(options.btns) ? options.btns : [];

    if (buttonList.includes('clear')) {
      $('<button type="button" class="btn btn-ghost btn-sm">')
        .text(i18n.$t('datePicker.clear') || 'Clear')
        .on('click', () => {
          this.$inputs.forEach(($input) => $input.val(''));
          this.#emit(null, 'clear');
        })
        .appendTo(this.$actions);
    }

    if (buttonList.includes('now')) {
      $('<button type="button" class="btn btn-outline btn-sm">')
        .text(i18n.$t('datePicker.now') || 'Now')
        .on('click', () => {
          const now = toInputValue(new Date(), type);
          this.$inputs.forEach(($input) => $input.val(now));
          this.#emit(options.range ? [now, now] : now, 'now');
        })
        .appendTo(this.$actions);
    }

    if (this.$actions.children().length) this.$root.append(this.$actions);

    const namespace = DatePicker.CONST.EVENT_NAMESPACE;
    this.$root.off(namespace).on('change' + namespace, 'input', () => {
      const current = this.$inputs.map(($input) => $input.val());
      if (
        options.range &&
        current[0] &&
        current[1] &&
        current[0] > current[1]
      ) {
        this.showMessage(
          i18n.$t('datePicker.rangeError') || 'End must be after start',
        );
        return;
      }
      this.#emit(options.range ? current : current[0], 'change');
    });

    options.$nativeInputs = this.$inputs;
    if (!nativeHost) $host.attr('data-lay-component', 'datePicker');
  }

  showMessage(message) {
    this.$message?.text(message || '');
    return this;
  }

  destroy() {
    if (this.$nativeHost?.length && this.$root?.length) {
      this.$root.before(this.$nativeHost);
    }
    this.$root?.remove();
    super.destroy();
  }

  #emit(value, source) {
    const options = this.options;
    options.value = value;
    this.showMessage('');

    const params = {
      instance: this,
      options,
      value,
      date: Array.isArray(value)
        ? value.map((item) => fromInputValue(item, options.type))
        : fromInputValue(value, options.type),
      source,
    };

    options.onChange?.(params);
    options.done?.(params);
    lay.event.call(
      options.$elem[0],
      DatePicker.componentName,
      'change(' + (options.filter || options.id) + ')',
      params,
    );
  }
}

export { DatePicker as datePicker };
