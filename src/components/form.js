/**
 * form
 *
 * Native HTML form controls styled with daisyUI.
 *
 * The implementation deliberately does not create Layui replacement widgets.
 * Native inputs/selects/checkboxes/radios remain the source of truth, while
 * this module keeps Layui's form API, validation rules and event contract.
 */
import { lay } from '../core/lay.js';
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';

const MOD_NAME = 'form';
const ELEM = '[data-component="form"]';
const ERROR_CLASS = 'input-error';
const TEXTAREA_ERROR_CLASS = 'textarea-error';
const SELECT_ERROR_CLASS = 'select-error';

const defaultVerify = {
  required(value) {
    if (value === undefined || value === null || !/[\S]+/.test(String(value))) {
      return i18n.$t('form.validateMessages.required');
    }
  },
  phone(value) {
    if (value && !/^1\d{10}$/.test(value)) {
      return i18n.$t('form.validateMessages.phone');
    }
  },
  email(value) {
    if (
      value &&
      !/^([a-zA-Z0-9_.-])+@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,})+$/.test(value)
    ) {
      return i18n.$t('form.validateMessages.email');
    }
  },
  url(value) {
    if (value && !/^(https?:)?\/\//.test(value)) {
      return i18n.$t('form.validateMessages.url');
    }
  },
  number(value) {
    if (
      value !== '' &&
      value !== null &&
      value !== undefined &&
      Number.isNaN(Number(value))
    ) {
      return i18n.$t('form.validateMessages.number');
    }
  },
  date(value) {
    if (value && !/^\d{4}[-/]\d{1,2}([-/]\d{1,2})?$/.test(value)) {
      return i18n.$t('form.validateMessages.date');
    }
  },
  identity(value) {
    if (value && !/(^\d{15}$)|(^\d{17}(x|X|\d)$)/.test(value)) {
      return i18n.$t('form.validateMessages.identity');
    }
  },
};

const isJQuery = (value) => Boolean(value && value.jquery);

const getControlClass = (elem) => {
  const tagName = elem.tagName.toLowerCase();
  if (tagName === 'textarea') return 'textarea textarea-bordered';
  if (tagName === 'select') return 'select select-bordered';

  if (tagName !== 'input') return '';

  const type = (elem.type || 'text').toLowerCase();
  if (
    type === 'hidden' ||
    ['button', 'submit', 'reset', 'image'].includes(type)
  ) {
    return '';
  }
  if (type === 'checkbox') {
    return elem.getAttribute('lay-skin') === 'switch'
      ? 'toggle toggle-primary'
      : 'checkbox checkbox-primary';
  }
  if (type === 'radio') return 'radio radio-primary';
  if (type === 'range') return 'range range-primary';
  if (type === 'file') return 'file-input file-input-bordered';
  return 'input input-bordered';
};

const getErrorClass = (elem) => {
  if (elem.tagName === 'TEXTAREA') return TEXTAREA_ERROR_CLASS;
  if (elem.tagName === 'SELECT') return SELECT_ERROR_CLASS;
  return ERROR_CLASS;
};

const submitForm = (trigger, filter, callback, event) => {
  const $trigger = $(trigger);
  const $form = $trigger.is(ELEM) ? $trigger : $trigger.closest(ELEM);
  if (!$form.length) return false;

  const verifyElem = $form.find('[lay-verify]');
  if (!form.validate(verifyElem)) {
    event?.preventDefault();
    return false;
  }

  const params = {
    elem: trigger,
    form: $form[0],
    field: form.getValue(filter, $form),
  };

  if (typeof callback === 'function') callback(params);
  const result = lay.event.call(
    trigger,
    MOD_NAME,
    'submit(' + (filter || $form.attr('lay-filter')) + ')',
    params,
  );
  if (result === false) event?.preventDefault();
  return result;
};

class Form {
  constructor() {
    this.config = {
      verify: { ...defaultVerify },
      autocomplete: null,
    };
  }

  set(options = {}) {
    $.extend(true, this.config, options);
    return this;
  }

  verify(settings = {}) {
    $.extend(true, this.config.verify, settings);
    return this;
  }

  getFormElem(filter) {
    return $(ELEM + (filter ? '[lay-filter="' + filter + '"]' : ''));
  }

  on(events, callback) {
    return lay.onevent.call(this, MOD_NAME, events, callback);
  }

  val(filter, values = {}) {
    const $forms = this.getFormElem(filter);

    $forms.each(function () {
      Object.entries(values).forEach(([name, value]) => {
        const $fields = $(this)
          .find('input,select,textarea')
          .filter(function () {
            return this.name === name;
          });
        if (!$fields.length) return;

        const first = $fields[0];
        if (first.type === 'radio') {
          $fields.each(function () {
            this.checked = String(this.value) === String(value);
          });
        } else if (first.type === 'checkbox') {
          $fields.each(function () {
            this.checked = Array.isArray(value)
              ? value.map(String).includes(String(this.value))
              : Boolean(value);
          });
        } else if (first.tagName === 'SELECT' && first.multiple) {
          $fields.val(Array.isArray(value) ? value : [value]);
        } else {
          $fields.val(value);
        }
      });
    });

    this.render(null, filter);
    return this.getValue(filter);
  }

  getValue(filter, itemForm) {
    const $forms = itemForm ? $(itemForm) : this.getFormElem(filter);
    const field = {};
    const nameIndex = {};

    $forms.find('input,select,textarea').each(function () {
      const elem = this;
      const name = (elem.name || '').trim();
      if (!name || elem.disabled) return;
      if (['checkbox', 'radio'].includes(elem.type) && !elem.checked) return;

      let key = name;
      if (/^.*\[\]$/.test(name)) {
        const base = name.slice(0, -2);
        const index = nameIndex[base] || 0;
        nameIndex[base] = index + 1;
        key = base + '[' + index + ']';
      }

      field[key] =
        elem.tagName === 'SELECT' && elem.multiple
          ? $(elem).val() || []
          : elem.value;
    });

    return field;
  }

  /**
   * Apply daisyUI classes directly to native controls.
   * No shadow inputs, proxy selects or legacy Layui widget markup are created.
   */
  render(type, filter) {
    let $scope = this.getFormElem(filter);
    let controls;

    if (
      isJQuery(type) ||
      (typeof Element !== 'undefined' && type instanceof Element)
    ) {
      const $target = $(type);
      if ($target.is(ELEM)) {
        $scope = $target;
        controls = $scope.find('input,select,textarea,button');
      } else {
        controls = $target;
      }
    } else {
      const selector = {
        input: 'input:not([type="checkbox"]):not([type="radio"])',
        select: 'select',
        checkbox: 'input[type="checkbox"]',
        radio: 'input[type="radio"]',
        button: 'button,input[type="submit"],input[type="button"]',
      };
      controls =
        type && selector[type]
          ? $scope.find(selector[type])
          : $scope.find('input,select,textarea,button');
    }

    controls.each((_, elem) => {
      if ($(elem).closest('[lay-ignore]').length) return;
      if (this.config.autocomplete && /^(INPUT|TEXTAREA)$/.test(elem.tagName)) {
        elem.setAttribute('autocomplete', this.config.autocomplete);
      }

      if (
        elem.tagName === 'BUTTON' ||
        ['submit', 'button', 'reset'].includes(elem.type)
      ) {
        elem.classList.add('btn');
        return;
      }

      const classes = getControlClass(elem);
      if (classes) elem.classList.add(...classes.split(' '));
      elem.removeAttribute('lay-form-rendered');
      elem.setAttribute('data-layui-control', 'native');
    });

    return this;
  }

  validate(target) {
    const $target = $(target);
    if (!$target.length) return true;

    let valid = true;
    $target.each((_, elem) => {
      const verify = elem.getAttribute('lay-verify');
      if (!verify) {
        if (!this.validate($(elem).find('[lay-verify]'))) valid = false;
        return;
      }

      const value = $(elem).val();
      const normalized = typeof value === 'string' ? value.trim() : value;
      const rules = verify.split('|');
      const errorClass = getErrorClass(elem);
      elem.classList.remove(errorClass);
      elem.removeAttribute('aria-invalid');
      elem.setCustomValidity?.('');

      for (const name of rules) {
        const rule = this.config.verify[name];
        if (!rule) continue;

        let error;
        if (typeof rule === 'function') {
          error = rule(normalized, elem);
        } else if (Array.isArray(rule)) {
          error = !rule[0].test(normalized) ? rule[1] : undefined;
        }
        if (name === 'required')
          error = elem.getAttribute('lay-reqtext') || error;

        if (error) {
          valid = false;
          elem.classList.add(errorClass);
          elem.setAttribute('aria-invalid', 'true');

          elem.setCustomValidity?.(String(error));
          elem.reportValidity?.();
          elem.focus?.();
          break;
        }
      }
    });

    return valid;
  }

  submit(filter, callback) {
    const target =
      (typeof document !== 'undefined' &&
        document.activeElement?.closest(ELEM)) ||
      this.getFormElem(typeof filter === 'string' ? filter : undefined)[0];
    if (!target) return false;
    return submitForm(
      target,
      typeof filter === 'string' ? filter : undefined,
      callback,
    );
  }
}

const form = new Form();
const $dom = $(document);

$dom.on('reset', ELEM, function () {
  const filter = $(this).attr('lay-filter');
  setTimeout(() => form.render(null, filter), 0);
});

$dom
  .on('submit', ELEM, function (event) {
    return submitForm(this, $(this).attr('lay-filter'), undefined, event);
  })
  .on('click', '[lay-submit]', function (event) {
    return submitForm(this, $(this).attr('lay-filter'), undefined, event);
  });

export { form };
