/**
 * tabs
 * Accessible tabs built from daisyUI tabs and native HTML panels.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Tabs extends Component {
  static componentName = 'tabs';

  static options = {
    elem: '[data-lay-component="tabs"]',
    trigger: 'click',
    headerMode: 'auto',
    closable: false,
    index: 0,
  };

  static get CONST() {
    return {
      ...super.CONST,
      ELEM: 'tabs',
      HEADER: 'tabs',
      CLOSE: 'tabs-close',
      BODY: 'tabs-panels',
      ITEM: 'tabs-panel',
      CARD: 'tabs-box',
    };
  }

  static {
    this.delegateInstanceMethods([
      'add',
      'close',
      'closeMult',
      'change',
      'getHeaderItem',
      'getBodyItem',
      'roll',
    ]);
  }

  static data(id) {
    const instance = this.getInstance(id);
    return instance ? instance.data() : {};
  }

  static refresh(id) {
    const instance = this.getInstance(id);
    instance?.roll('auto');
  }

  render() {
    const options = this.options;
    const $root = options.$elem;
    this.$rootElem = $root;
    $root.attr('data-lay-component', 'tabs');

    if (
      Array.isArray(options.header) &&
      typeof options.header[0] !== 'string'
    ) {
      const $tabs = $('<div class="tabs tabs-border" role="tablist">');

      options.header.forEach((item, index) => {
        const $header = this.#renderHeaderItem(item, index);
        const body = options.body?.[index] || {};
        const $panel = this.#renderBodyItem(body, index);
        // DaisyUI reveals a panel through the adjacent .tab + .tab-content pair.
        $tabs.append($header, $panel);
      });

      $root.empty().append($tabs);
    } else {
      this.#normalizeExistingMarkup();
    }

    this.#cacheElements();
    this.#renderClose();

    const current = Number.isInteger(Number(options.index))
      ? Number(options.index)
      : 0;
    const active = this.data().index;
    const targetIndex = Math.max(
      0,
      Math.min(
        this.getContainer().header.items.length - 1,
        active < 0 ? current : active,
      ),
    );
    if (targetIndex >= 0) this.change(targetIndex, true);
    this.#events();

    lay.event.call(
      $root[0],
      Tabs.componentName,
      'afterRender(' + options.id + ')',
      this.data(),
    );
  }

  add(opts = {}) {
    const { header, body } = this.getContainer();
    const mode = opts.mode || 'append';
    const data = this.data();
    const index = opts.index === undefined ? data.index : Number(opts.index);

    const $header = this.#renderHeaderItem(opts, header.items.length);
    const $panel = this.#renderBodyItem(opts, body.items.length);

    if (mode === 'prepend') {
      header.elem.prepend($panel).prepend($header);
    } else if (mode === 'before' || mode === 'after') {
      const referenceHeader = this.getHeaderItem(index);
      const referencePanel = this.getBodyItem(index);
      if (!referenceHeader.length || !referencePanel.length) {
        header.elem.append($header, $panel);
      } else if (mode === 'before') {
        referenceHeader.before($header);
        $header.after($panel);
      } else {
        referencePanel.after($header);
        $header.after($panel);
      }
    } else {
      header.elem.append($header, $panel);
    }

    this.#cacheElements();
    this.#renderClose();
    const newIndex = this.getContainer().header.items.index(
      this.getHeaderItem(opts.id || $header.attr('data-tab-id')),
    );
    if (opts.active !== false) this.change(newIndex, true);
    else this.roll('auto');
    opts.done?.({
      ...this.data(),
      headerItem: $header,
      bodyItem: $panel,
    });
  }

  close(index, force = false) {
    const data = this.data();
    const header = this.getHeaderItem(index === undefined ? data.index : index);
    if (!header.length || header.attr('data-closable') === 'false') return;

    const itemIndex = this.getContainer().header.items.index(header);
    const before = lay.event.call(
      header[0],
      Tabs.componentName,
      'beforeClose(' + this.options.id + ')',
      { ...data, index: itemIndex },
    );
    if (!force && before === false) return;

    if (header.hasClass('tab-active')) {
      const headerItems = this.getContainer().header.items;
      const next = itemIndex < headerItems.length - 1 ? itemIndex + 1 : itemIndex - 1;
      if (next >= 0) this.change(next, true);
    }

    this.getBodyItem(header.attr('data-tab-id') || itemIndex).remove();
    header.remove();
    this.#cacheElements();

    const after = this.data();
    if (after.index === -1 && after.length) this.change(0, true);

    lay.event.call(
      this.data().thisHeaderItem[0] || this.$rootElem[0],
      Tabs.componentName,
      'afterClose(' + this.options.id + ')',
      this.data(),
    );
  }

  closeMult(mode = 'all', index) {
    const headers = this.getContainer().header.items;
    const currentIndex =
      index === undefined ? this.data().index : Number(index);
    const keep = [];

    headers.each((i, elem) => {
      const $item = $(elem);
      const pinned = $item.attr('data-closable') === 'false';
      const shouldClose =
        !pinned &&
        (mode === 'all' ||
          (mode === 'other' && i !== currentIndex) ||
          (mode === 'right' && i > currentIndex) ||
          (mode === 'left' && i < currentIndex));

      if (shouldClose) {
        this.getBodyItem($item.attr('data-tab-id') || i).remove();
        $item.remove();
      } else {
        keep.push($item);
      }
    });

    this.#cacheElements();
    if (this.data().index === -1 && keep.length) this.change(0, true);
    this.roll('auto');
    lay.event.call(
      this.$rootElem[0],
      Tabs.componentName,
      'afterClose(' + this.options.id + ')',
      this.data(),
    );
  }

  change(index, force = false) {
    const header = this.getHeaderItem(index);
    if (!header.length) return;

    if (header.attr('data-unselect') !== undefined) return;
    const itemIndex = this.getContainer().header.items.index(header);
    const data = this.data();

    if (!force) {
      const allowed = lay.event.call(
        header[0],
        Tabs.componentName,
        'beforeChange(' + this.options.id + ')',
        {
          ...data,
          from: { index: data.index, headerItem: data.thisHeaderItem },
          to: { index: itemIndex, headerItem: header },
        },
      );
      if (allowed === false) return;
    }

    const tabId = header.attr('data-tab-id');
    const panel = this.getBodyItem(tabId || itemIndex);

    this.getContainer()
      .header.items.removeClass('tab-active')
      .attr('aria-selected', 'false')
      .attr('tabindex', '-1');
    header
      .addClass('tab-active')
      .attr('aria-selected', 'true')
      .attr('tabindex', '0');

    this.getContainer().body.items.prop('hidden', true);
    panel.prop('hidden', false);

    this.roll('auto', itemIndex);
    lay.event.call(
      header[0],
      Tabs.componentName,
      'afterChange(' + this.options.id + ')',
      this.data(),
    );
  }

  roll(mode = 'auto', index) {
    const headers = this.getContainer().header.items;
    const headerContainer = this.getContainer().header.elem[0];
    if (!headerContainer) return;

    if (mode === 'prev') {
      headerContainer.scrollBy({
        left: -headerContainer.clientWidth,
        behavior: 'smooth',
      });
      return;
    }
    if (mode === 'next') {
      headerContainer.scrollBy({
        left: headerContainer.clientWidth,
        behavior: 'smooth',
      });
      return;
    }
    if (mode === 'init' || this.options.headerMode === 'normal') return;

    const target = headers.eq(
      index === undefined ? this.data().index : index,
    )[0];
    target?.scrollIntoView?.({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }

  getHeaderItem(index) {
    const items = this.getContainer().header.items;
    if (typeof index === 'string') {
      return items.filter((_, elem) => $(elem).attr('data-tab-id') === index);
    }
    return items.eq(Number(index));
  }

  getBodyItem(index) {
    const items = this.getContainer().body.items;
    if (typeof index === 'string') {
      const match = items.filter(
        (_, elem) => $(elem).attr('data-tab-id') === index,
      );
      if (match.length) return match;
      return items.eq(this.getContainer().header.items.index(this.getHeaderItem(index)));
    }
    return items.eq(Number(index));
  }

  data() {
    const container = this.getContainer();
    const thisHeaderItem = container.header.items.filter('.tab-active');
    const index = container.header.items.index(thisHeaderItem);
    const tabId = thisHeaderItem.attr('data-tab-id');
    return {
      options: this.options,
      container,
      thisHeaderItem,
      thisBodyItem: this.getBodyItem(tabId || index),
      index,
      length: container.header.items.length,
    };
  }

  #normalizeExistingMarkup() {
    const $root = this.options.$elem;
    let $tabs = $root.children('[role="tablist"]').first();
    const $panelsWrapper = $root.children('[data-tabs-panels]').first();

    if (!$tabs.length) {
      const $oldHeader = $root.children('ul').first();
      const $oldPanels = $root.children('div').not('[role="tablist"]').first();
      $tabs = $('<div class="tabs tabs-border" role="tablist">');

      if ($oldHeader.length) {
        const $legacyPanels = $oldPanels.children();
        $oldHeader.children().each((index, elem) => {
          const $item = $(elem);
          const id = $item.attr('lay-id') || index;
          const $tab = $('<div class="tab" role="tab" tabindex="-1">')
            .html($item.html())
            .attr('data-tab-id', id)
            .attr('aria-selected', 'false');
          const $legacyPanel = $legacyPanels.filter((_, panel) => {
            return String($(panel).attr('lay-id') ?? index) === String(id);
          }).first();
          const $panel = $('<section class="tab-content" role="tabpanel">')
            .html($legacyPanel.length ? $legacyPanel.html() : '')
            .attr('data-tab-id', id)
            .prop('hidden', true);
          $tabs.append($tab, $panel);
        });
      }

      $root.empty().append($tabs);
    } else if ($panelsWrapper.length) {
      // Migrate previously generated markup into daisyUI's adjacent tab/panel pairs.
      $tabs.children('[role="tab"]').each((index, elem) => {
        const $tab = $(elem);
        const id = $tab.attr('data-tab-id');
        const $panel = $panelsWrapper.children('[role="tabpanel"]').filter((_, panel) => {
          const panelId = $(panel).attr('data-tab-id');
          return id !== undefined ? panelId === id : $(panel).index() === index;
        }).first();
        if ($panel.length) $tab.after($panel);
      });
      $panelsWrapper.remove();
    }

    $tabs.addClass('tabs tabs-border');
    $tabs.attr('role', 'tablist');
    $root.attr('data-lay-component', 'tabs');
  }

  #cacheElements() {
    const container = this.getContainer();
    this.$header = container.header.elem;
    this.$panels = container.body.elem;
  }

  getContainer() {
    const $root = this.$rootElem || this.options.$elem;
    const $tabs = $root.children('[role="tablist"]').first();
    return {
      header: {
        elem: $tabs,
        items: $tabs.children('[role="tab"]'),
      },
      body: {
        elem: $tabs,
        items: $tabs.children('[role="tabpanel"]'),
      },
    };
  }

  #renderHeaderItem(opts = {}, index = 0) {
    const id = opts.id ?? opts.layid ?? index;
    const $item = $('<div class="tab" role="tab" tabindex="-1">')
      .attr('data-tab-id', id)
      .attr('lay-id', id)
      .attr('aria-selected', 'false')
      .html(opts.title || 'New Tab');

    if (opts.closable === false) $item.attr('data-closable', 'false');
    if (opts.unselect) $item.attr('data-unselect', 'true');
    return $item;
  }

  #renderBodyItem(opts = {}, index = 0) {
    const id = opts.id ?? opts.layid ?? index;
    return $('<section class="tab-content" role="tabpanel">')
      .attr('data-tab-id', id)
      .attr('lay-id', id)
      .prop('hidden', true)
      .html(opts.content || '');
  }

  #renderClose() {
    const options = this.options;
    const headers = this.getContainer().header.items;
    headers.each((index, elem) => {
      const $header = $(elem);
      const id = $header.attr('data-tab-id');
      $header.children('[data-tab-close]').remove();

      const config = options.header?.[index];
      const closable =
        config?.closable !== false && $header.attr('data-closable') !== 'false';
      if (!options.closable || !closable) return;

      $(
        '<button type="button" class="btn btn-ghost btn-xs" data-tab-close aria-label="Close tab">×</button>',
      )
        .on('click', (event) => {
          event.stopPropagation();
          this.close(id || index);
        })
        .appendTo($header);
    });
  }

  #events() {
    const options = this.options;
    const $root = this.options.$elem;
    const namespace = Tabs.CONST.EVENT_NAMESPACE;
    $root.off(namespace);

    $root.on(options.trigger + namespace, '[role="tab"]', (event) => {
      const $tab = $(event.currentTarget);
      this.change(
        $tab.attr('data-tab-id') || this.getContainer().header.items.index($tab),
      );
    });

    $root.on('keydown' + namespace, '[role="tab"]', (event) => {
      const tabs = this.getContainer().header.items;
      const current = tabs.index($(event.currentTarget));
      let next = current;
      if (event.key === 'ArrowRight')
        next = Math.min(tabs.length - 1, current + 1);
      if (event.key === 'ArrowLeft') next = Math.max(0, current - 1);
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== current) {
        event.preventDefault();
        this.change(next);
        this.getHeaderItem(next).trigger('focus');
      }
    });
  }
}

export { Tabs as tabs };
