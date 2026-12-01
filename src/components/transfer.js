/**
 * transfer
 * Accessible two-list transfer selector using daisyUI cards and checkboxes.
 */
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Transfer extends Component {
  static componentName = 'transfer';

  static options = {
    elem: '[data-lay-component="transfer"]',
    width: 240,
    height: 360,
    data: [],
    value: [],
    showSearch: false,
    title: null,
    text: {
      none: i18n.$t('transfer.noData'),
      searchNone: i18n.$t('transfer.noMatch'),
    },
  };

  static {
    this.delegateInstanceMethods(['getData']);
  }

  constructor(options) {
    super(options);
    this.options.title = options?.title || [
      i18n.$t('transfer.title')[0] || 'Available',
      i18n.$t('transfer.title')[1] || 'Selected',
    ];
    this.options.text = {
      ...this.options.text,
      ...(options?.text || {}),
    };
  }

  render() {
    const options = this.options;
    options.data = (options.data || []).map((item) => ({ ...item }));
    options.value = [...(options.value || [])].map(String);
    this.$rootElem = $(
      '<div class="lay-transfer grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3">',
    ).attr('data-lay-component', 'transfer');

    this.$panels = [0, 1].map((index) => this.#createPanel(index));
    this.$actions = $(
      '<div class="lay-transfer-actions flex md:flex-col gap-2 justify-center">',
    );
    this.$moveRight = $(
      '<button type="button" class="btn btn-primary" aria-label="Move selected right">→</button>',
    );
    this.$moveLeft = $(
      '<button type="button" class="btn btn-outline" aria-label="Move selected left">←</button>',
    );
    this.$actions.append(this.$moveRight, this.$moveLeft);

    options.$elem
      .empty()
      .append(this.$panels[0].root, this.$actions, this.$panels[1].root);

    this.#renderLists();
    this.#bindEvents();
  }

  getData(value) {
    this.#syncValue();
    const ids = (value || this.options.value).map(String);
    return ids
      .map((id) => this.options.data.find((item) => String(item.value) === id))
      .filter(Boolean);
  }

  #createPanel(index) {
    const title = Array.isArray(this.options.title)
      ? this.options.title[index]
      : index === 0
        ? 'Available'
        : 'Selected';

    const $root = $('<section class="card bg-base-100 border border-base-300">')
      .attr('data-index', index)
      .css({ width: '100%', minWidth: 0 });
    const $body = $('<div class="card-body p-3 gap-2">');
    const $header = $('<div class="flex items-center gap-2">');
    const $all = $('<input type="checkbox" class="checkbox checkbox-primary">');
    const $title = $('<span class="font-semibold">').text(title);
    const $count = $('<span class="badge badge-sm">');
    $header.append($all, $title, $count);

    const $search = this.options.showSearch
      ? $(
          '<input type="search" class="input input-bordered input-sm w-full">',
        ).attr('placeholder', i18n.$t('transfer.searchPlaceholder'))
      : $();

    const $list = $('<ul class="menu p-0 lay-transfer-list">')
      .css({ overflowY: 'auto', minHeight: '8rem' })
      .attr('aria-label', title);

    $body.append($header);
    if ($search.length) $body.append($search);
    $body.append($list);
    $root.append($body);

    return {
      root: $root,
      header: $header,
      all: $all,
      count: $count,
      search: $search,
      list: $list,
    };
  }

  #renderLists() {
    const selected = new Set(this.options.value.map(String));
    this.$panels.forEach((panel, index) => panel.list.empty());

    this.options.data.forEach((item) => {
      const side = selected.has(String(item.value)) ? 1 : 0;
      const panel = this.$panels[side];
      const $item = $('<li>');
      const $label = $('<label class="flex items-center gap-2">');
      const $checkbox = $(
        '<input type="checkbox" class="checkbox checkbox-sm checkbox-primary">',
      )
        .val(item.value)
        .prop('disabled', Boolean(item.disabled))
        .prop('checked', Boolean(item.checked));
      const $text = $('<span class="min-w-0 break-words">').text(
        item.title ?? item.label ?? item.value,
      );
      $label.append($checkbox, $text);
      $item.data('item', item).append($label);
      panel.list.append($item);
    });

    this.#syncPanelState();
  }

  #syncPanelState() {
    this.$panels.forEach((panel) => {
      const $visible = panel.list.children('li:visible');
      const $checkboxes = $visible.find(
        'input[type="checkbox"]:not(:disabled)',
      );
      const checkedCount = $checkboxes.filter(':checked').length;
      panel.count.text($visible.length);
      panel.all
        .prop(
          'checked',
          $checkboxes.length > 0 && checkedCount === $checkboxes.length,
        )
        .prop(
          'indeterminate',
          checkedCount > 0 && checkedCount < $checkboxes.length,
        );
      panel.root.toggleClass('opacity-60', $visible.length === 0);
    });

    this.$moveRight.prop('disabled', !this.#hasChecked(0));
    this.$moveLeft.prop('disabled', !this.#hasChecked(1));
    this.#syncValue();
  }

  #hasChecked(index) {
    return (
      this.$panels[index].list.find(
        'input[type="checkbox"]:checked:not(:disabled)',
      ).length > 0
    );
  }

  #syncValue() {
    // Search only changes visibility; it must never remove selected values.
    this.options.value = this.$panels[1].list
      .children('li')
      .map((_, item) => String($(item).find('input').val()))
      .get();
    return this;
  }

  #move(index, selectedItems) {
    const target = this.$panels[index === 0 ? 1 : 0].list;
    const source = this.$panels[index].list;
    const moved = [];

    const items =
      selectedItems ||
      source.children('li').filter(function () {
        return (
          $(this).find('input[type="checkbox"]').prop('checked') &&
          !$(this).find('input[type="checkbox"]').prop('disabled')
        );
      });

    items.each((_, elem) => {
      const $item = $(elem);
      const data = $item.data('item');
      if (!data || data.disabled) return;
      $item.find('input').prop('checked', false);
      target.append($item);
      moved.push(data);
    });

    this.#syncPanelState();
    this.options.onChange?.({
      instance: this,
      options: this.options,
      data: moved,
      index,
      value: this.options.value.slice(),
    });
  }

  #bindEvents() {
    const namespace = Transfer.CONST.EVENT_NAMESPACE;
    this.$rootElem.off(namespace);

    this.$panels.forEach((panel, index) => {
      panel.all.on('change' + namespace, () => {
        panel.list
          .find('input[type="checkbox"]:not(:disabled):visible')
          .prop('checked', panel.all.prop('checked'));
        this.#syncPanelState();
      });

      panel.list.on('change' + namespace, 'input[type="checkbox"]', () => {
        this.#syncPanelState();
      });

      panel.list.on('dblclick' + namespace, 'li', (event) => {
        const $item = $(event.currentTarget);
        const data = $item.data('item');
        const result = this.options.dblclick?.({
          elem: $item,
          data,
          index,
        });
        if (result !== false && !data?.disabled) {
          this.#move(index, $item);
        }
      });

      panel.search.on('input' + namespace, () => {
        const query = panel.search.val().trim();
        panel.list.children('li').each((_, elem) => {
          const title = $(elem).find('span').text();
          const haystack =
            this.options.showSearch === 'cs' ? title : title.toLowerCase();
          const needle =
            this.options.showSearch === 'cs' ? query : query.toLowerCase();
          $(elem).toggle(!needle || haystack.includes(needle));
        });
        this.#syncPanelState();
      });
    });

    this.$moveRight.on('click' + namespace, () => this.#move(0));
    this.$moveLeft.on('click' + namespace, () => this.#move(1));
  }
}

export { Transfer as transfer };
