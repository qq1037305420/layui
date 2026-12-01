/**
 * treeTable
 * Hierarchical data rendered as a native daisyUI table.
 *
 * The previous implementation wrapped the legacy table's fixed-column DOM
 * and private CSS hooks. This adapter keeps the tree-table data API while
 * delegating the visible rows to the native table renderer.
 */
import { $ } from 'jquery';
import { lay } from '../core/lay.js';
import { table } from './table.js';

const DEFAULT_TREE = {
  customName: {
    children: 'children',
    id: 'id',
    name: 'name',
    pid: 'parentId',
  },
  data: {
    cascade: 'all',
    isSimpleData: false,
  },
  async: {
    enable: false,
  },
  view: {},
};

const instances = new Map();

const escapeHtml = (value) => lay.escape(String(value ?? ''));

const walkTree = (nodes, names, callback, path = []) => {
  (nodes || []).forEach((node, index) => {
    const nodePath = [...path, index];
    callback(node, nodePath);
    walkTree(node[names.children] || [], names, callback, nodePath);
  });
};

const toFlat = (
  nodes,
  names,
  expanded,
  path = [],
  depth = 0,
  visible = true,
  parentId = null,
) => {
  const rows = [];
  (nodes || []).forEach((node, index) => {
    const nodePath = [...path, index];
    const key = String(node[names.id] ?? nodePath.join('-'));
    const children = node[names.children] || [];
    const hasChildren = children.length > 0;
    const open = expanded.has(key);
    const flat = {
      ...node,
      __treeId: key,
      __treePath: nodePath.join('-'),
      __treeDepth: depth,
      __treeHasChildren: hasChildren,
      __treeExpanded: open,
      __treeParentId: parentId,
      LAY_DATA_INDEX: nodePath.join('-'),
    };

    if (visible) rows.push(flat);
    const descendantsVisible = visible && open;
    const descendants = toFlat(
      children,
      names,
      expanded,
      nodePath,
      depth + 1,
      descendantsVisible,
      key,
    );
    if (descendants.length) rows.push(...descendants);
  });
  return rows;
};

const findNode = (nodes, names, target, parent = null) => {
  for (let index = 0; index < (nodes || []).length; index++) {
    const node = nodes[index];
    const id = String(node[names.id]);
    if (id === String(target)) return { node, parent, index };
    const found = findNode(node[names.children] || [], names, target, node);
    if (found) return found;
  }
  return null;
};

class TreeTableInstance {
  constructor(options) {
    this.options = $.extend(
      true,
      {
        data: [],
        page: false,
        tree: DEFAULT_TREE,
      },
      options || {},
    );
    this.options.tree = $.extend(
      true,
      {},
      DEFAULT_TREE,
      this.options.tree || {},
    );
    this.names = this.options.tree.customName;
    this.id =
      this.options.id ||
      $(this.options.elem).attr('id') ||
      'tree-table-' + ++treeTable.index;
    this.options.id = this.id;
    this.expanded = new Set();
    this.#captureExpanded(this.options.data || []);
    this.originalData = this.options.data || [];
    this.#renderTable();
  }

  #captureExpanded(nodes) {
    walkTree(nodes, this.names, (node) => {
      if (node.expanded || node.spread || node.LAY_EXPAND) {
        this.expanded.add(String(node[this.names.id]));
      }
    });
  }

  #flattenVisible() {
    return toFlat(this.originalData, this.names, this.expanded);
  }

  #decorateColumns(cols) {
    const rows = Array.isArray(cols?.[0]) ? cols : [cols || []];
    const columns = rows.flat();
    const structuralTypes = ['checkbox', 'radio', 'numbers', 'space'];
    const first = columns.find(
      (column) => !structuralTypes.includes(column.type),
    );
    if (!first) return rows;

    columns.forEach((column) => {
      if (structuralTypes.includes(column.type)) return;
      const existingTemplet = column.templet;

      if (column === first) {
        column.templet = (row, context) => {
          const rawTitle =
            row[this.names.name] ?? row[first.field] ?? row.title ?? '';
          const title = existingTemplet
            ? existingTemplet.call(first, row, context)
            : escapeHtml(rawTitle);
          const indent = Math.max(0, Number(row.__treeDepth) || 0) * 1.25;
          const toggle = row.__treeHasChildren
            ? '<button type="button" class="btn btn-ghost btn-xs tree-table-toggle" ' +
              'data-tree-id="' +
              escapeHtml(row.__treeId) +
              '" ' +
              'aria-label="' +
              (row.__treeExpanded ? 'Collapse' : 'Expand') +
              '" ' +
              'aria-expanded="' +
              String(Boolean(row.__treeExpanded)) +
              '">' +
              (row.__treeExpanded ? '−' : '+') +
              '</button>'
            : '<span class="inline-block w-6"></span>';

          return (
            '<div class="flex items-center gap-1 min-w-0" style="padding-inline-start:' +
            indent +
            'rem">' +
            toggle +
            '<span class="min-w-0">' +
            title +
            '</span></div>'
          );
        };
      } else if (existingTemplet) {
        column.templet = (row, context) =>
          existingTemplet.call(column, row, context);
      } else if (column.field) {
        // The table renderer outputs templet values as HTML; escape plain cell
        // values here so tree-table can safely render its own toggle markup.
        column.templet = (row) => escapeHtml(row[column.field] ?? '');
      }
    });

    return rows;
  }

  #renderTable() {
    const data = this.#flattenVisible();
    const options = {
      ...this.options,
      elem: this.options.elem,
      id: this.id,
      data,
      page: false,
      // Tree cells contain escaped text plus trusted, component-generated controls.
      escape: false,
      cols: this.#decorateColumns(
        Array.isArray(this.options.cols?.[0])
          ? this.options.cols.map((row) => row.map((col) => ({ ...col })))
          : (this.options.cols || []).map((col) => ({ ...col })),
      ),
      rowClick: (params) => {
        this.options.rowClick?.(params);
      },
      done: (params) => {
        this.options.done?.({ ...params, treeData: this.originalData });
      },
    };

    this.tableInstance = table.render(options);
    this.options = this.tableInstance.config;
    this.options.id = this.id;
    this.$host = $(this.options.elem);
    this.$tableRoot = this.$host.find('[data-table-id="' + this.id + '"]');
    this.#bindEvents();
    instances.set(this.id, this);
    return this;
  }

  #refresh() {
    const data = this.#flattenVisible();
    table.reloadData(this.id, { data, page: false, count: data.length });
    this.$tableRoot = this.$host.find('[data-table-id="' + this.id + '"]');
    this.#bindEvents();
    return this;
  }

  #bindEvents() {
    this.$host.off('.lay-tree-table-' + this.id);
    this.$host.on(
      'click.lay-tree-table-' + this.id,
      '.tree-table-toggle',
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        const id = $(event.currentTarget).attr('data-tree-id');
        this.expandNode({ id });
      },
    );
  }

  getOptions() {
    return this.options;
  }

  refresh() {
    return this.#refresh();
  }

  getData(isSimpleData = false) {
    if (!isSimpleData) return this.originalData;
    const flat = [];
    walkTree(this.originalData, this.names, (node) => {
      const copy = { ...node };
      delete copy[this.names.children];
      flat.push(copy);
    });
    return flat;
  }

  getNodeById(id) {
    return findNode(this.originalData, this.names, id)?.node;
  }

  getNodeDataByIndex(index) {
    const target = String(index);
    let result;
    walkTree(this.originalData, this.names, (node, path) => {
      const key = String(node[this.names.id] ?? path.join('-'));
      if (key === target || path.join('-') === target) result = node;
    });
    return result;
  }

  getNodesByFilter(filter, opts = {}) {
    if (typeof filter !== 'function') return [];
    const root =
      opts.parentNode?.data?.[this.names.children] || this.originalData;
    const result = [];
    walkTree(root, this.names, (node) => {
      if (filter(node)) result.push(node);
    });
    return opts.isSingle ? result.slice(0, 1) : result;
  }

  expandNode(options = {}) {
    const id = options.id ?? options.index;
    if (id === undefined) return;
    const node = this.getNodeById(id) || this.getNodeDataByIndex(id);
    if (!node) return;
    const key = String(node[this.names.id] ?? id);
    const expand = options.expandFlag ?? !this.expanded.has(key);
    if (expand) {
      this.expanded.add(key);
      node.expanded = true;
      node.spread = true;
    } else {
      this.expanded.delete(key);
      node.expanded = false;
      node.spread = false;
    }
    this.#refresh();
    const params = {
      instance: this,
      options: this.options,
      data: node,
      expanded: expand,
    };
    this.options.onExpand?.(params);
    lay.event.call(
      this.$host[0],
      'treeTable',
      'expand(' + this.id + ')',
      params,
    );
    options.done?.(params);
  }

  expandAll(expandFlag = true) {
    walkTree(this.originalData, this.names, (node) => {
      const id = String(node[this.names.id]);
      if (expandFlag) {
        this.expanded.add(id);
        node.expanded = true;
      } else {
        this.expanded.delete(id);
        node.expanded = false;
      }
    });
    return this.#refresh();
  }

  reload(options = {}, deep = false) {
    this.options = $.extend(deep, {}, this.options, options);
    if (options.tree) {
      this.options.tree = $.extend(true, {}, DEFAULT_TREE, options.tree);
      this.names = this.options.tree.customName;
    }
    if (options.data) {
      this.originalData = options.data;
      this.expanded.clear();
      this.#captureExpanded(this.originalData);
    }
    this.#refresh();
    return this.publicApi();
  }

  updateNode(id, data) {
    const node = this.getNodeById(id) || this.getNodeDataByIndex(id);
    if (!node) return;
    Object.assign(node, data || {});
    return this.#refresh();
  }

  removeNode(id) {
    const found = findNode(this.originalData, this.names, id);
    if (!found) return;
    const list = found.parent
      ? found.parent[this.names.children]
      : this.originalData;
    list.splice(found.index, 1);
    this.expanded.delete(String(id));
    return this.#refresh();
  }

  addNodes(parentId, nodes) {
    const newNodes = Array.isArray(nodes) ? nodes : [nodes];
    const parent =
      parentId === undefined || parentId === null
        ? null
        : this.getNodeById(parentId);
    if (parent) {
      parent[this.names.children] ||= [];
      parent[this.names.children].push(...newNodes);
      this.expanded.add(String(parent[this.names.id]));
    } else {
      this.originalData.push(...newNodes);
    }
    return this.#refresh();
  }

  setRowChecked(index, checked, callbackFlag = false) {
    const node = this.getNodeById(index) || this.getNodeDataByIndex(index);
    if (!node) return;
    node.LAY_CHECKED = checked !== false;
    const rows = this.#flattenVisible();
    const rowIndex = rows.findIndex(
      (row) => String(row.__treeId) === String(node[this.names.id]),
    );
    if (rowIndex >= 0)
      table.setRowChecked(this.id, {
        index: rowIndex,
        checked: node.LAY_CHECKED,
      });
    if (callbackFlag) {
      this.options.onCheck?.({
        instance: this,
        data: node,
        checked: node.LAY_CHECKED,
      });
    }
  }

  checkStatus() {
    return table.checkStatus(this.id);
  }

  checkAllNodes(checked = true) {
    walkTree(this.originalData, this.names, (node) => {
      node.LAY_CHECKED = Boolean(checked);
    });
    this.#refresh();
    return this;
  }

  sort(field, type = 'asc') {
    const compare = (a, b) => {
      const left = a[field];
      const right = b[field];
      return (
        (left > right ? 1 : left < right ? -1 : 0) * (type === 'desc' ? -1 : 1)
      );
    };
    const sortNodes = (nodes) => {
      nodes.sort(compare);
      nodes.forEach((node) => sortNodes(node[this.names.children] || []));
    };
    sortNodes(this.originalData);
    return this.#refresh();
  }

  resize() {
    table.resize(this.id);
    return this;
  }

  hideCol(cols) {
    table.hideCol(this.id, cols);
    return this;
  }

  publicApi() {
    return {
      config: this.options,
      reload: (options, deep) => this.reload(options, deep),
      reloadData: (options, deep) =>
        treeTable.reloadData(this.id, options, deep),
    };
  }

  destroy() {
    this.$host?.off('.lay-tree-table-' + this.id);
    instances.delete(this.id);
    table.cache[this.id] = [];
    table.destroy(this.id);
  }
}

export const treeTable = {
  index: 0,
  config: {},

  set(options = {}) {
    Object.assign(this.config, options);
    return this;
  },

  on: table.on,
  eachCols: table.eachCols,
  resize(id) {
    if (id) instances.get(id)?.resize();
    else instances.forEach((instance) => instance.resize());
  },
  getOptions(id) {
    return instances.get(id)?.getOptions() || table.getOptions(id);
  },
  hideCol(id, columns) {
    instances.get(id)?.hideCol(columns);
  },
  render(options) {
    const instance = new TreeTableInstance(options);
    const api = instance.publicApi();
    api.instance = instance;
    return api;
  },
  renderData(id, data) {
    return instances.get(id)?.reload(data ? { data } : {});
  },
  reload(id, options = {}, deep = false) {
    return instances.get(id)?.reload(options, deep);
  },
  reloadData(id, options = {}, deep = false) {
    const instance = instances.get(id);
    if (!instance) return;
    if (options.data) return instance.reload(options, deep);
    if (options.url) {
      return table.reloadData(id, options, deep);
    }
    return instance.reload(options, deep);
  },
  expandNode(id, options) {
    return instances.get(id)?.expandNode(options);
  },
  expandAll(id, expandFlag = true) {
    return instances.get(id)?.expandAll(expandFlag);
  },
  getData(id, isSimpleData = false) {
    return instances.get(id)?.getData(isSimpleData) || [];
  },
  getNodeById(id, dataId) {
    return instances.get(id)?.getNodeById(dataId);
  },
  getNodeDataByIndex(id, index) {
    return instances.get(id)?.getNodeDataByIndex(index);
  },
  getNodesByFilter(id, filter, options) {
    return instances.get(id)?.getNodesByFilter(filter, options) || [];
  },
  updateNode(id, nodeId, data) {
    return instances.get(id)?.updateNode(nodeId, data);
  },
  removeNode(id, nodeId) {
    return instances.get(id)?.removeNode(nodeId);
  },
  addNodes(id, parentId, nodes) {
    return instances.get(id)?.addNodes(parentId, nodes);
  },
  setRowChecked(id, options = {}) {
    const instance = instances.get(id);
    return instance?.setRowChecked(
      options.id ?? options.index,
      options.checked,
      options.callbackFlag,
    );
  },
  checkStatus(id) {
    return instances.get(id)?.checkStatus() || table.checkStatus(id);
  },
  checkAllNodes(id, checked = true) {
    return instances.get(id)?.checkAllNodes(checked);
  },
  sort(id, field, type) {
    return instances.get(id)?.sort(field, type);
  },
  reloadAsyncNode(id, nodeId) {
    const instance = instances.get(id);
    const node = instance?.getNodeById(nodeId);
    if (!instance || !node) return;
    node[instance.names.children] = [];
    instance.expanded.delete(String(nodeId));
    return instance.expandNode({ id: nodeId, expandFlag: true });
  },
};

export { treeTable as treeTableApi };
