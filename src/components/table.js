/**
 * table
 * Native HTML table rendered with daisyUI table, buttons and pagination.
 *
 * Layout-specific Layui table DOM (fixed clones, hidden layout tables and
 * icon-font toolbars) is intentionally removed. Data, paging, sorting,
 * selection and reload APIs remain available.
 */
import { lay } from '../core/lay.js';
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { laytpl } from '../core/laytpl.js';

const CHECK_NAME = 'LAY_CHECKED';
const INDEX_NAME = 'LAY_INDEX';
const DISABLED_NAME = 'LAY_DISABLED';
const instances = new Map();

const flattenColumns = (cols = []) => {
  const rows = Array.isArray(cols[0]) ? cols : [cols];
  const leaves = [];
  const walk = (column) => {
    if (Array.isArray(column.children) && column.children.length) {
      column.children.forEach(walk);
    } else {
      leaves.push(column);
    }
  };
  rows.forEach((row) => row.forEach(walk));
  return { rows, leaves };
};

const csvCell = (value) => {
  const text = String(value ?? '').replace(/"/g, '""');
  return '"' + text + '"';
};

const parseCell = (column, row, index) => {
  const value = column.field ? row[column.field] : '';
  if (typeof column.templet === 'function') {
    return column.templet.call(column, row, { index, field: column.field });
  }
  if (typeof column.templet === 'string') {
    return laytpl(column.templet).render({ ...row, d: row, index, value });
  }
  if (value === undefined || value === null) return '';
  return value;
};

class TableView {
  constructor(options) {
    this.options = $.extend(true, {}, table.config, options);
    this.options.where = this.options.where || {};
    this.options.response = {
      statusName: 'code',
      statusCode: 0,
      msgName: 'msg',
      dataName: 'data',
      countName: 'count',
      ...this.options.response,
    };
    this.options.request = {
      pageName: 'page',
      limitName: 'limit',
      ...this.options.request,
    };
    this.id =
      this.options.id ||
      $(this.options.elem).attr('id') ||
      'table-' + ++table.index;
    this.options.id = this.id;
    this.page = Number(this.options.page?.current || 1);
    this.limit = Number(this.options.page?.limit || this.options.limit || 10);
    this.count = Number(this.options.count || 0);
    this.sortField = this.options.initSort?.field || '';
    this.sortType = this.options.initSort?.type || '';
    this.data = [...(this.options.data || [])];
    this.hiddenFields = new Set();
    this.render();
  }

  render() {
    const $host = $(this.options.elem);
    if (!$host.length) return this;
    this.$host = $host;
    this.options.$elem = $host;

    this.$root = $(
      '<section class="w-full min-w-0" data-lay-component="table">',
    )
      .attr('data-table-id', this.id)
      .attr('lay-filter', this.options.filter || this.id);

    if (this.options.className) this.$root.addClass(this.options.className);
    if (this.options.width)
      this.$root.css('width', this.#cssSize(this.options.width));
    if (this.options.height)
      this.$root.css('max-height', this.#cssSize(this.options.height));

    this.$toolbar = $(
      '<div class="flex flex-wrap items-center gap-2 flex flex-wrap items-center gap-2">',
    );
    this.$scroll = $('<div class="overflow-auto max-w-full">');
    this.$table = $('<table class="table">');
    this.$thead = $('<thead>');
    this.$tbody = $('<tbody>');
    this.$tfoot = $('<tfoot>');
    this.$table.append(this.$thead, this.$tbody, this.$tfoot);
    this.$scroll.append(this.$table);
    this.$pagination = $(
      '<div class="flex flex-wrap items-center justify-between gap-3 flex flex-wrap items-center justify-between gap-3">',
    );

    this.$root.empty().append(this.$toolbar, this.$scroll, this.$pagination);
    if ($host.is('table')) {
      $host.after(this.$root).hide();
    } else {
      $host.empty().append(this.$root);
    }

    this.#renderToolbar();
    this.#renderHead();
    table.cache[this.id] = this.data;
    if (this.options.url) {
      this.#loadRemote();
    } else {
      this.#renderBody();
      this.#renderPagination();
      this.#renderTotal();
      this.options.done?.({
        data: this.data,
        count: this.count || this.data.length,
        config: this.options,
      });
    }

    instances.set(this.id, this);
    thisTable.that[this.id] = this;
    thisTable.config[this.id] = this.options;
    this.#bindEvents();
    return this;
  }

  reload(options = {}, deep = false, type) {
    void type;
    this.options = $.extend(deep, {}, this.options, options);
    this.options.where = this.options.where || {};
    if (options.page?.current) this.page = Number(options.page.current);
    else if (options.page?.curr) this.page = Number(options.page.curr);
    if (options.limit || options.page?.limit) {
      this.limit = Number(options.limit || options.page.limit);
    }
    if (options.data) this.data = [...options.data];
    if (this.options.url) this.#loadRemote();
    else this.#refresh();
    return this.publicApi();
  }

  reloadData(options = {}, deep = false) {
    const allowed = { ...options };
    delete allowed.elem;
    delete allowed.id;
    delete allowed.cols;
    delete allowed.width;
    delete allowed.height;
    delete allowed.maxHeight;
    delete allowed.toolbar;
    delete allowed.className;
    delete allowed.css;
    this.options = $.extend(deep, {}, this.options, allowed);
    this.page = Number(
      allowed.page?.current || allowed.page?.curr || this.page,
    );
    this.limit = Number(allowed.limit || allowed.page?.limit || this.limit);
    if (allowed.data) this.data = [...allowed.data];
    if (this.options.url) this.#loadRemote();
    else this.#refresh();
    return this.publicApi();
  }

  resize() {
    this.#renderHead();
    this.#renderBody();
    return this;
  }

  setColsWidth() {
    return this.resize();
  }

  updateRow(index, fields) {
    const row = this.data[index];
    if (!row) return;
    Object.assign(row, fields || {});
    this.#renderBody();
    return this;
  }

  setRowChecked(options = {}) {
    const index = Number(options.index);
    const checked = options.checked !== false;
    if (!Number.isFinite(index)) return;
    const row = this.data[index];
    if (!row || row[DISABLED_NAME]) return;
    row[CHECK_NAME] = checked;
    this.#renderBody();
  }

  getOptions() {
    return this.options;
  }

  dispose() {
    this.$root?.remove();
    this.$host?.show();
    instances.delete(this.id);
    delete thisTable.that[this.id];
    delete thisTable.config[this.id];
  }

  publicApi() {
    return {
      config: this.options,
      reload: (options, deep) => this.reload(options, deep),
      reloadData: (options, deep) => this.reloadData(options, deep),
      resize: () => this.resize(),
      setColsWidth: () => this.setColsWidth(),
    };
  }

  #cssSize(value) {
    return typeof value === 'number' ? value + 'px' : value;
  }

  #renderToolbar() {
    const options = this.options;
    this.$toolbar.empty();

    if (options.title) {
      this.$toolbar.append(
        $('<h2 class="font-semibold text-lg mr-auto">').text(options.title),
      );
    }

    const toolbarItems = Array.isArray(options.toolbar) ? options.toolbar : [];
    toolbarItems.forEach((item) => {
      const $button = $('<button type="button" class="btn btn-sm btn-outline">')
        .text(item.text || item.title || item.name || 'Action')
        .on('click', () =>
          item.onClick?.({ instance: this.publicApi(), options }),
        );
      this.$toolbar.append($button);
    });

    if (options.defaultToolbar?.includes('exports')) {
      $('<button type="button" class="btn btn-sm btn-ghost">')
        .text('Export CSV')
        .on('click', () => table.exportFile(this.id))
        .appendTo(this.$toolbar);
    }
  }

  #renderHead() {
    const columns = flattenColumns(this.options.cols || []);
    this.columns = columns.leaves;
    this.$thead.empty();

    const $row = $('<tr>');
    this.columns.forEach((column) => {
      const $th = $('<th>').attr('data-field', column.field || '');
      if (column.hide || this.hiddenFields.has(column.field))
        $th.prop('hidden', true);

      if (column.type === 'checkbox') {
        const $all = $(
          '<input type="checkbox" class="checkbox checkbox-sm checkbox-primary" aria-label="Select all rows">',
        );
        $th.append($all);
      } else if (column.type === 'radio' || column.type === 'space') {
        $th.text(column.title || '');
      } else {
        const $label = $('<span>').text(column.title || column.field || '');
        if (column.sort) {
          const $sort = $('<button type="button" class="btn btn-ghost btn-xs">')
            .append($label)
            .attr('data-sort-field', column.field);
          if (this.sortField === column.field) {
            $sort.append(this.sortType === 'asc' ? ' ↑' : ' ↓');
          }
          $th.append($sort);
        } else {
          $th.append($label);
        }
      }

      if (column.width) $th.css('width', this.#cssSize(column.width));
      if (column.minWidth || this.options.cellMinWidth) {
        $th.css(
          'min-width',
          this.#cssSize(column.minWidth || this.options.cellMinWidth),
        );
      }
      if (column.align) $th.css('text-align', column.align);
      $row.append($th);
    });

    this.$thead.append($row);
  }

  #renderBody() {
    const options = this.options;
    const $body = this.$tbody.empty();
    const allData = this.data || [];
    const pageEnabled =
      options.page === true ||
      (options.page && typeof options.page === 'object');
    const remote = Boolean(options.url);
    const start = pageEnabled && !remote ? (this.page - 1) * this.limit : 0;
    const shown =
      pageEnabled && !remote
        ? allData.slice(start, start + this.limit)
        : allData;
    const columnInfo =
      this.columns || flattenColumns(options.cols || []).leaves;

    if (!shown.length) {
      const $empty = $('<tr><td class="text-center opacity-60 py-8">').text(
        options.text?.none || i18n.$t('table.noData'),
      );
      $empty.children('td').attr('colspan', Math.max(1, columnInfo.length));
      $body.append($empty);
      table.cache[this.id] = allData;
      return;
    }

    shown.forEach((row, index) => {
      const dataIndex = start + index;
      const displayIndex =
        (remote ? (this.page - 1) * this.limit : start) + index;
      row[INDEX_NAME] = dataIndex;
      const $tr = $('<tr>').attr('data-index', dataIndex);
      columnInfo.forEach((column) => {
        const $td = $('<td>').attr('data-field', column.field || '');
        if (column.hide || this.hiddenFields.has(column.field))
          $td.prop('hidden', true);

        if (column.type === 'checkbox' || column.type === 'radio') {
          const type = column.type;
          const $control = $('<input>')
            .attr('type', type)
            .addClass(
              type === 'checkbox'
                ? 'checkbox checkbox-primary checkbox-sm'
                : 'radio radio-primary radio-sm',
            )
            .attr(
              'name',
              type === 'radio' ? 'layui-table-radio-' + this.id : undefined,
            )
            .val(row[column.field || 'LAY_INDEX'] ?? dataIndex)
            .prop(
              'checked',
              type === 'checkbox'
                ? Boolean(row[CHECK_NAME])
                : Boolean(row[CHECK_NAME]),
            )
            .prop('disabled', Boolean(row[DISABLED_NAME]));
          $td.append($control);
        } else if (column.type === 'numbers') {
          $td.text(displayIndex + 1);
        } else if (column.type === 'space') {
          $td.text('');
        } else {
          const value = parseCell(column, row, dataIndex);
          if (column.templetHtml === true && typeof value === 'string') {
            // Explicit opt-in for component-generated HTML (e.g. tree toggles).
            $td.html(value);
          } else if (options.escape !== false && typeof value === 'string') {
            $td.text(value);
          } else {
            $td.html(value);
          }
        }

        if (column.align) $td.css('text-align', column.align);
        if (column.edit) $td.attr('contenteditable', 'true');
        $tr.append($td);
      });

      if (options.rowStyle) {
        const style =
          typeof options.rowStyle === 'function'
            ? options.rowStyle(row, dataIndex)
            : options.rowStyle;
        if (style) $tr.attr('style', style);
      }

      if (options.rowClass) {
        const className =
          typeof options.rowClass === 'function'
            ? options.rowClass(row, dataIndex)
            : options.rowClass;
        if (className) $tr.addClass(className);
      }

      $body.append($tr);
    });

    table.cache[this.id] = allData;
    this.#syncCheckAll();
  }

  #renderTotal() {
    const totalCols = this.columns?.filter((column) => column.totalRow) || [];
    this.$tfoot.empty();
    if (!totalCols.length) return;

    const $row = $('<tr>');
    this.columns.forEach((column) => {
      const $cell = $('<td>');
      if (column.totalRow) {
        const values = this.data.map((row) => Number(row[column.field]) || 0);
        const total =
          column.totalRow === 'avg'
            ? values.reduce((sum, value) => sum + value, 0) /
              (values.length || 1)
            : values.reduce((sum, value) => sum + value, 0);
        $cell.text(total);
      }
      $row.append($cell);
    });
    this.$tfoot.append($row);
  }

  #renderPagination() {
    const options = this.options;
    this.$pagination.empty();
    if (!(
      options.page === true ||
      (options.page && typeof options.page === 'object')
    ))
      return;

    const totalPages = Math.max(
      1,
      Math.ceil((this.count || this.data.length) / this.limit),
    );
    const current = Math.min(totalPages, Math.max(1, this.page));
    this.page = current;

    const $meta = $('<span class="text-sm opacity-70">').text(
      i18n.$t('laypage.total', { total: this.count || this.data.length }),
    );
    const $controls = $('<div class="flex items-center gap-2">');
    const $prev = $('<button type="button" class="btn btn-sm">').text('‹');
    const $label = $('<span class="text-sm tabular-nums">').text(
      current + ' / ' + totalPages,
    );
    const $next = $('<button type="button" class="btn btn-sm">').text('›');
    const $limit = $('<select class="select select-bordered select-sm">');

    $prev.prop('disabled', current <= 1);
    $next.prop('disabled', current >= totalPages);
    (options.limits || [10, 20, 30, 50]).forEach((limit) => {
      $('<option>')
        .val(limit)
        .text(limit + ' / page')
        .prop('selected', Number(limit) === this.limit)
        .appendTo($limit);
    });

    $prev.on('click', () => this.#changePage(current - 1));
    $next.on('click', () => this.#changePage(current + 1));
    $limit.on('change', () => {
      this.limit = Number($limit.val());
      this.page = 1;
      this.#refresh();
    });

    $controls.append($prev, $label, $next);
    this.$pagination.append($meta, $controls, $limit);
  }

  #changePage(page) {
    const totalPages = Math.max(
      1,
      Math.ceil((this.count || this.data.length) / this.limit),
    );
    this.page = Math.max(1, Math.min(totalPages, Number(page) || 1));
    if (this.options.url) this.#loadRemote();
    else this.#refresh();

    this.options.page?.onChange?.({
      curr: this.page,
      limit: this.limit,
      instance: this.publicApi(),
    });
  }

  #refresh() {
    if (this.sortField && this.sortType && this.options.autoSort !== false) {
      const field = this.sortField;
      const factor = this.sortType === 'asc' ? 1 : -1;
      this.data.sort((a, b) => {
        const left = a[field];
        const right = b[field];
        return (left > right ? 1 : left < right ? -1 : 0) * factor;
      });
    }
    this.#renderHead();
    this.#renderBody();
    this.#renderPagination();
    this.#renderTotal();
    this.options.done?.({
      data: this.data,
      count: this.count || this.data.length,
      config: this.options,
    });
  }

  async #loadRemote() {
    const options = this.options;
    const params = {
      ...options.where,
      ...(options.page === false || options.page === null
        ? {}
        : {
            [options.request.pageName]: this.page,
            [options.request.limitName]: this.limit,
          }),
    };

    const method = (options.method || 'GET').toUpperCase();
    let url = options.url;
    const init = {
      method,
      headers: { ...(options.headers || {}) },
    };

    if (method === 'GET') {
      const query = new URLSearchParams(
        Object.entries(params).map(([key, value]) => [key, String(value)]),
      );
      url += (url.includes('?') ? '&' : '?') + query.toString();
    } else {
      init.headers['Content-Type'] ||= 'application/json';
      init.body = JSON.stringify(params);
    }

    this.$tbody.html(
      '<tr><td class="text-center py-8" colspan="' +
        Math.max(1, this.columns?.length || 1) +
        '"><span class="loading loading-spinner loading-md" aria-label="Loading"></span></td></tr>',
    );

    try {
      const response = await fetch(url, init);
      if (!response.ok)
        throw new Error(response.statusText || 'Request failed');
      let result =
        options.dataType === 'text'
          ? await response.text()
          : await response.json();

      if (typeof options.parseData === 'function') {
        result = options.parseData(result) || result;
      }

      const responseConfig = options.response;
      if (
        result?.[responseConfig.statusName] !== undefined &&
        result[responseConfig.statusName] !== responseConfig.statusCode
      ) {
        throw new Error(result[responseConfig.msgName] || 'Request failed');
      }

      const rows = result?.[responseConfig.dataName] ?? result?.data ?? [];
      this.data = Array.isArray(rows) ? rows : [];
      this.count = Number(
        result?.[responseConfig.countName] ?? result?.count ?? this.data.length,
      );
      table.cache[this.id] = this.data;
      this.#refresh();
    } catch (error) {
      this.$tbody.html(
        $('<tr><td class="text-center text-error py-6">').text(error.message),
      );
      options.error?.(error);
    }
  }

  #syncCheckAll() {
    const all = this.data.filter((row) => !row[DISABLED_NAME]);
    const selected = all.filter((row) => row[CHECK_NAME]);
    this.$thead
      .find('input[type="checkbox"]')
      .prop('checked', all.length > 0 && selected.length === all.length);
  }

  #bindEvents() {
    const namespace = 'lay-table-' + this.id;
    this.$root.off(namespace);

    this.$root.on(
      'change' + namespace,
      'tbody input[type="checkbox"],tbody input[type="radio"]',
      (event) => {
        const $tr = $(event.currentTarget).closest('tr');
        const index = Number($tr.attr('data-index'));
        const row = this.data[index];
        if (!row) return;

        if (event.currentTarget.type === 'radio') {
          this.data.forEach((item) => (item[CHECK_NAME] = false));
        }
        row[CHECK_NAME] = event.currentTarget.checked;
        this.#syncCheckAll();

        lay.event.call(
          event.currentTarget,
          'table',
          event.currentTarget.type + '(' + this.options.filter + ')',
          {
            checked: event.currentTarget.checked,
            data: row,
            tr: $tr,
            config: this.options,
          },
        );
      },
    );

    this.$root.on(
      'change' + namespace,
      'thead input[type="checkbox"]',
      (event) => {
        const checked = event.currentTarget.checked;
        this.data.forEach((row) => {
          if (!row[DISABLED_NAME]) row[CHECK_NAME] = checked;
        });
        this.#renderBody();
        lay.event.call(
          event.currentTarget,
          'table',
          'checkbox(' + this.options.filter + ')',
          {
            checked,
            data: this.data,
          },
        );
      },
    );

    this.$root.on('click' + namespace, '[data-sort-field]', (event) => {
      const field = $(event.currentTarget).attr('data-sort-field');
      if (this.sortField === field) {
        this.sortType = this.sortType === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortField = field;
        this.sortType = 'asc';
      }
      if (this.options.autoSort !== false) {
        this.page = 1;
        this.#refresh();
      } else {
        this.options.where = {
          ...this.options.where,
          field,
          order: this.sortType,
        };
        this.#loadRemote();
      }
      lay.event.call(
        event.currentTarget,
        'table',
        'sort(' + this.options.filter + ')',
        {
          field,
          type: this.sortType,
          config: this.options,
        },
      );
    });

    this.$root.on('click' + namespace, 'tbody tr', (event) => {
      if ($(event.target).closest('input,button,a,select,textarea').length)
        return;
      const $tr = $(event.currentTarget);
      const index = Number($tr.attr('data-index'));
      const row = this.data[index];
      this.options.rowClick?.({
        instance: this.publicApi(),
        options: this.options,
        data: row,
        tr: $tr,
        event,
      });
      lay.event.call($tr[0], 'table', 'row(' + this.options.filter + ')', {
        data: row,
        tr: $tr,
        config: this.options,
      });
    });

    this.$root.on(
      'blur' + namespace,
      'tbody td[contenteditable="true"]',
      (event) => {
        const $cell = $(event.currentTarget);
        const $tr = $cell.closest('tr');
        const index = Number($tr.attr('data-index'));
        const field = $cell.attr('data-field');
        const row = this.data[index];
        if (!row || !field) return;
        row[field] = $cell.text();
        const params = {
          value: row[field],
          field,
          data: row,
          tr: $tr,
          config: this.options,
        };
        this.options.edit?.(params);
        lay.event.call(
          $cell[0],
          'table',
          'edit(' + this.options.filter + ')',
          params,
        );
      },
    );
  }
}

const thisTable = { that: Object.create(null), config: Object.create(null) };

export const table = {
  index: 0,
  cache: {},
  config: {
    checkName: CHECK_NAME,
    indexName: INDEX_NAME,
    disabledName: DISABLED_NAME,
    limit: 10,
    loading: true,
    escape: true,
    autoSort: true,
    defaultToolbar: ['exports'],
    cols: [],
    page: false,
  },

  set(options) {
    Object.assign(this.config, options || {});
    return this;
  },

  on(events, callback) {
    return lay.onevent.call(this, 'table', events, callback);
  },

  render(options) {
    const instance = new TableView(options || {});
    return instance.publicApi();
  },

  init(options = {}) {
    const selector = options.elem || '[data-lay-component="table"]';
    $(selector).each((_, elem) => {
      const data = lay.options(elem);
      this.render({ ...data, elem });
    });
    return this;
  },

  eachCols(id, callback, cols) {
    if (typeof id === 'function') {
      cols = callback;
      callback = id;
      id = undefined;
    }
    const options = id ? this.getOptions(id) : null;
    const source = cols || options?.cols || this.config.cols || [];
    const columns = flattenColumns(source).leaves;
    columns.forEach((column, index) => callback?.(index, column));
    return columns;
  },

  getOptions(id) {
    return thisTable.config[id] || instances.get(id)?.options || null;
  },

  getData(id) {
    return (this.cache[id] || []).map((row) => this.clearCacheKey(row));
  },

  checkStatus(id) {
    const data = this.cache[id] || [];
    const selected = data.filter(
      (row) => row[CHECK_NAME] && !row[DISABLED_NAME],
    );
    const valid = data.filter((row) => !row[DISABLED_NAME]);
    return {
      data: selected.map((row) => this.clearCacheKey(row)),
      dataCache: selected,
      isAll: valid.length > 0 && selected.length === valid.length,
    };
  },

  setRowChecked(id, options) {
    const instance = instances.get(id);
    instance?.setRowChecked(options);
  },

  resize(id) {
    if (id) instances.get(id)?.resize();
    else instances.forEach((instance) => instance.resize());
  },

  destroy(id) {
    if (id) instances.get(id)?.dispose();
    else instances.forEach((instance) => instance.dispose());
  },

  reload(id, options = {}, deep = false) {
    return instances.get(id)?.reload(options, deep);
  },

  reloadData(id, options = {}, deep = false) {
    return instances.get(id)?.reloadData(options, deep);
  },

  renderData(id, data) {
    const instance = instances.get(id);
    if (!instance) return;
    if (data) instance.reloadData({ data });
    else instance.reloadData({});
    return instance.publicApi();
  },

  hideCol(id, cols) {
    const instance = instances.get(id);
    if (!instance) return;

    if (typeof cols === 'boolean') {
      instance.columns.forEach((column) => {
        if (column.field)
          instance.hiddenFields[cols ? 'add' : 'delete'](column.field);
      });
    } else {
      (Array.isArray(cols) ? cols : [cols]).forEach((item) => {
        if (!item?.field) return;
        if (item.hide) instance.hiddenFields.add(item.field);
        else instance.hiddenFields.delete(item.field);
      });
    }
    instance.resize();
  },

  exportFile(id, data, opts) {
    const options = this.getOptions(id) || {};
    const rows = data || this.getData(id);
    const columns = flattenColumns(options.cols || []).leaves.filter(
      (column) =>
        column.field &&
        column.type !== 'checkbox' &&
        column.type !== 'radio' &&
        !column.hide,
    );
    const csv = [
      columns.map((column) => csvCell(column.title || column.field)).join(','),
      ...rows.map((row, index) =>
        columns
          .map((column) => csvCell(parseCell(column, row, index)))
          .join(','),
      ),
    ].join('\r\n');
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (opts?.title || options.title || 'table') + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  clearCacheKey(data) {
    if (Array.isArray(data)) return data.map((row) => this.clearCacheKey(row));
    const copy = { ...(data || {}) };
    delete copy[CHECK_NAME];
    delete copy[INDEX_NAME];
    delete copy[DISABLED_NAME];
    return copy;
  },

  getTrHtml(id, data = [], options = {}) {
    const config = this.getOptions(id) || options;
    const columns = flattenColumns(config.cols || []).leaves;
    return data
      .map((row, index) => {
        const cells = columns
          .map((column) => {
            if (column.type === 'numbers')
              return '<td>' + (index + 1) + '</td>';
            const value = parseCell(column, row, index);
            return (
              '<td>' +
              (config.escape === false
                ? value
                : lay.escape(String(value ?? ''))) +
              '</td>'
            );
          })
          .join('');
        return '<tr data-index="' + index + '">' + cells + '</tr>';
      })
      .join('');
  },

  renderDataCache: {},
};
