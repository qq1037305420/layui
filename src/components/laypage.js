/**
 * laypage
 * Accessible pagination rendered with daisyUI join/button/select classes.
 */
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Laypage extends Component {
  static componentName = 'laypage';

  static options = {
    count: 0,
    current: 1,
    limit: 10,
    limits: [10, 20, 30, 40, 50],
    pageCount: 5,
    prev: '‹',
    next: '›',
    layout: ['prev', 'page', 'next'],
    hideOnSinglePage: false,
  };

  static {
    this.delegateInstanceMethods(['jump']);
  }

  constructor(options) {
    super(options);
    this.overrideArrayOptions(options);
  }

  render() {
    const options = this.options;
    const totalPages = Math.max(
      1,
      Math.ceil(Number(options.count) / Number(options.limit)) || 1,
    );
    options.current = Math.min(
      totalPages,
      Math.max(1, Number(options.current) || 1),
    );
    options.pageCount = Math.min(
      totalPages,
      Math.max(1, Number(options.pageCount) || 1),
    );

    if (totalPages === 1 && options.hideOnSinglePage) {
      options.$elem.empty();
      return;
    }

    this.$rootElem = $('<nav class="flex flex-wrap items-center gap-3" aria-label="Pagination">');
    this.$rootElem.addClass(options.className || '');
    if (options.align) this.$rootElem.attr('data-align', options.align);
    if (options.size === 'sm') this.$rootElem.addClass('flex flex-wrap items-center gap-3-sm');
    if (options.size === 'lg') this.$rootElem.addClass('flex flex-wrap items-center gap-3-lg');
    if (options.css) this.$rootElem.attr('style', options.css);

    const $items = $('<div class="join" role="group">');
    this.$rootElem.append($items);

    const templates = {
      count: () =>
        $('<span class="flex flex-wrap items-center gap-3-count">').text(
          i18n.$t('laypage.total', { total: options.count }),
        ),
      prev: () =>
        this.#button(
          options.prev,
          options.current - 1,
          options.current <= 1,
          'Previous',
        ),
      page: () => this.#pages(totalPages),
      simplePage: () =>
        $('<span class="flex flex-wrap items-center gap-3-simple">').text(
          options.current + ' / ' + totalPages,
        ),
      next: () =>
        this.#button(
          options.next,
          options.current + 1,
          options.current >= totalPages,
          'Next',
        ),
      limits: () => this.#limits(),
      refresh: () =>
        this.#button(
          '↻',
          options.current,
          false,
          'Refresh',
          'data-refresh="true"',
        ),
      jump: () => this.#jumpControl(totalPages),
    };

    options.layout.forEach((name) => {
      const custom = options.templates?.[name];
      const result = custom
        ? custom({ instance: this, options: { ...options, totalPages } })
        : templates[name]?.();

      if (result === undefined || result === null) return;
      if (Array.isArray(result)) {
        result.forEach((item) => $items.append(item));
      } else {
        $items.append(result);
      }
    });

    options.$elem.empty().append(this.$rootElem);
    this.#events();
  }

  jump(page) {
    const target = Number(page);
    if (Number.isFinite(target) && target > 0) {
      this.options.current = target;
    }
    this.render();
    this.options.onChange?.({ instance: this, options: this.options });
  }

  #button(label, page, disabled, ariaLabel, extra = '') {
    const $button = $('<button type="button" class="btn join-item">')
      .html(label)
      .attr('aria-label', ariaLabel);

    if (disabled || this.options.disabled) {
      $button.prop('disabled', true).addClass('btn-disabled');
    } else {
      $button.attr('data-page', page);
    }
    if (page === this.options.current) $button.addClass('btn-active');
    if (this.options.theme === 'background' && page === this.options.current) {
      $button.addClass('btn-primary');
    }
    if (extra) {
      const attribute = extra.match(/^(data-[^=]+)="([^"]*)"$/);
      if (attribute) $button.attr(attribute[1], attribute[2]);
    }
    return $button;
  }

  #pages(totalPages) {
    const options = this.options;
    const current = options.current;
    const pageCount = options.pageCount;
    const half = Math.floor((pageCount - 1) / 2);
    let start = Math.max(1, current - half);
    let end = Math.min(totalPages, start + pageCount - 1);
    start = Math.max(1, end - pageCount + 1);

    const result = [];
    if (options.first !== false && start > 1) {
      result.push(this.#button('1', 1, false, 'Page 1'));
    }
    if (options.first !== false && start > 2) {
      result.push(
        $(
          '<span class="btn join-item btn-disabled" aria-hidden="true">…</span>',
        ),
      );
    }

    for (let page = start; page <= end; page++) {
      const $button = this.#button(String(page), page, false, 'Page ' + page);
      if (page === current) $button.attr('aria-current', 'page');
      result.push($button);
    }

    if (options.last !== false && end < totalPages - 1) {
      result.push(
        $(
          '<span class="btn join-item btn-disabled" aria-hidden="true">…</span>',
        ),
      );
    }
    if (options.last !== false && end < totalPages) {
      result.push(
        this.#button(
          String(totalPages),
          totalPages,
          false,
          'Page ' + totalPages,
        ),
      );
    }
    return result;
  }

  #limits() {
    const options = this.options;
    const $select = $('<select class="select select-bordered select-sm">').attr(
      'aria-label',
      'Rows per page',
    );

    options.limits.forEach((limit) => {
      $('<option>')
        .val(limit)
        .text(limit + ' ' + i18n.$t('laypage.pagesize'))
        .prop('selected', Number(limit) === Number(options.limit))
        .appendTo($select);
    });
    return $select;
  }

  #jumpControl(totalPages) {
    const $wrapper = $('<label class="flex flex-wrap items-center gap-3-jump">');
    const $input = $(
      '<input class="input input-bordered input-sm" type="number" min="1">',
    )
      .attr('max', totalPages)
      .val(this.options.current)
      .attr('aria-label', 'Page number');
    const $button = $('<button type="button" class="btn btn-sm">').text(
      i18n.$t('laypage.confirm'),
    );
    $wrapper.append($input, $button);
    return $wrapper;
  }

  #events() {
    const options = this.options;
    const $root = this.$rootElem;
    const namespace = Laypage.CONST.EVENT_NAMESPACE;
    $root.off(namespace);

    if (options.disabled) return;

    $root.on('click' + namespace, '[data-page]', (event) => {
      this.jump($(event.currentTarget).attr('data-page'));
    });

    $root.on('change' + namespace, 'select', (event) => {
      options.limit = Number(event.currentTarget.value);
      this.jump(1);
      options.onLimitChange?.({ instance: this, options });
    });

    const jumpFromInput = () => {
      const value = Number($root.find('.flex flex-wrap items-center gap-3-jump input').val());
      if (value >= 1) this.jump(value);
    };
    $root.on('click' + namespace, '.flex flex-wrap items-center gap-3-jump button', jumpFromInput);
    $root.on('keydown' + namespace, '.flex flex-wrap items-center gap-3-jump input', (event) => {
      if (event.key === 'Enter') jumpFromInput();
    });
    $root.on('click' + namespace, '[data-refresh]', () => {
      options.onChange?.({ instance: this, options });
    });
  }
}

export { Laypage as laypage };
