/**
 * tree
 * Nested native disclosures and checkboxes using daisyUI menu primitives.
 */
import { lay } from '../core/lay.js';
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

const getNodeCheckbox = ($node) =>
  $node
    .children('[data-tree-row]')
    .children('details')
    .children('summary')
    .children('input[type="checkbox"]')
    .add($node.children('label').children('input[type="checkbox"]'))
    .first();

const getNodeChildren = ($node) =>
  $node
    .children('[data-tree-row]')
    .children('details')
    .children('ul')
    .children('li')
    .add($node.children('details').children('ul').children('li'));

export class Tree extends Component {
  static componentName = 'tree';

  static options = {
    elem: '[data-lay-component="tree"]',
    data: [],
    showCheckbox: false,
    showLine: true,
    accordion: false,
    onlyIconControl: false,
    isJump: false,
    edit: false,
    customName: {
      id: 'id',
      title: 'title',
      children: 'children',
    },
  };

  static {
    this.delegateInstanceMethods(['getChecked', 'setChecked']);
  }

  constructor(options) {
    super(options);
    this.options.text = {
      defaultNodeName: i18n.$t('tree.defaultNodeName'),
      none: i18n.$t('tree.noData'),
      ...(options?.text || {}),
    };
    this.options.customName = {
      id: 'id',
      title: 'title',
      children: 'children',
      ...(options?.customName || {}),
    };
  }

  render() {
    const options = this.options;
    const names = options.customName;
    const $root = $('<ul class="menu menu-vertical w-full">')
      .attr('data-lay-component', 'tree')
      .attr('data-tree-id', options.id)
      .attr('aria-label', options.ariaLabel || 'Tree');

    this.$rootElem = $root;
    this.flatData = [];
    this.nodeElements = new Map();

    const buildNodes = (nodes, $list, parentIds = []) => {
      (nodes || []).forEach((item, index) => {
        const id = item[names.id] ?? parentIds.concat(index).join('.');
        const title =
          item[names.title] || item.label || options.text.defaultNodeName;
        const children = item[names.children] || [];
        const hasChildren = Array.isArray(children) && children.length > 0;
        this.flatData.push(item);

        const $li = $('<li>')
          .attr('data-tree-node-id', id)
          .toggleClass('menu-disabled', Boolean(item.disabled))
          .data('item', item);
        this.nodeElements.set(item, $li);

        const $checkbox = options.showCheckbox
          ? $(
              '<input type="checkbox" class="checkbox checkbox-sm checkbox-primary shrink-0">',
            )
              .val(id)
              .attr('data-tree-checkbox', '')
              .prop('checked', Boolean(item.checked))
              .prop('disabled', Boolean(item.disabled))
              .attr('aria-label', 'Select ' + String(title))
              .on('click', (event) => event.stopPropagation())
          : null;

        const createLabel = () => {
          if (options.isJump && item.href && !item.disabled) {
            return $('<a class="grow min-w-0">')
              .attr('href', item.href)
              .attr('target', item.target || '_self')
              .text(title);
          }
          return $('<button type="button" class="grow min-w-0">')
            .text(title)
            .prop('disabled', Boolean(item.disabled));
        };

        if (hasChildren) {
          const $details = $('<details class="grow min-w-0">').prop(
            'open',
            Boolean(item.spread),
          );
          const $summary = $('<summary class="flex min-w-0 items-center gap-2">');
          if ($checkbox) $summary.append($checkbox);
          $summary.append($('<span class="grow min-w-0">').text(title));

          // Keep the checkbox beside (not inside) the native disclosure control.
          // The row wrapper supplies a stable horizontal layout within daisyUI menu.
          const $children = $('<ul>');
          buildNodes(children, $children, [...parentIds, id]);
          $details.append($summary, $children);

          if (options.accordion) {
            $details.attr(
              'name',
              'tree-' + options.id + '-' + parentIds.join('-'),
            );
          }

          const $row = $('<div class="flex min-w-0 items-start gap-2" data-tree-row>');
          $row.append($details);
          $li.append($row);

          // Navigation stays separate from the disclosure control.
          if (options.isJump && item.href && !item.disabled) {
            $('<a class="shrink-0">')
              .attr('href', item.href)
              .attr('target', item.target || '_self')
              .attr('aria-label', 'Open ' + String(title))
              .text('↗')
              .appendTo($row);
          }
        } else if ($checkbox) {
          const $selection = $('<label class="flex items-center gap-2" data-tree-checkbox>')
            .append(
              $checkbox,
              $('<span class="grow min-w-0">').text(title),
            );
          $li.append($selection);

          if (options.isJump && item.href && !item.disabled) {
            $('<a class="shrink-0">')
              .attr('href', item.href)
              .attr('target', item.target || '_self')
              .attr('aria-label', 'Open ' + String(title))
              .text('↗')
              .appendTo($li);
          }
        } else {
          $li.append(createLabel());
        }

        if (options.edit) {
          const actions =
            options.edit === true
              ? ['add', 'update', 'del']
              : Array.isArray(options.edit)
                ? options.edit
                : [];
          const $actions = $('<div class="flex items-center gap-1 shrink-0">');
          actions.forEach((action) => {
            const labels = { add: '+', update: 'Edit', del: '×' };
            $('<button type="button" class="btn btn-ghost btn-xs">')
              .attr('data-tree-action', action)
              .attr('aria-label', action + ' ' + String(title))
              .text(labels[action] || action)
              .appendTo($actions);
          });
          if ($actions.children().length) $li.append($actions);
        }
        $list.append($li);
      });
    };

    buildNodes(options.data || [], $root);
    options.$elem.empty().append($root);

    if (!this.flatData.length) {
      $root.append(
        $('<li class="menu-disabled">').text(
          options.text.none || i18n.$t('tree.noData'),
        ),
      );
    }

    this.#initializeCheckboxTree();
    this.#bindEvents();
  }

  getChecked() {
    const names = this.options.customName;
    const build = (nodes) => {
      const checked = [];
      (nodes || []).forEach((item) => {
        const $node = this.nodeElements?.get(item);
        const isChecked = $node
          ? getNodeCheckbox($node).prop('checked')
          : false;
        const children = build(item[names.children] || []);
        if (isChecked) {
          const clone = { ...item, checked: true };
          if (Array.isArray(item[names.children]))
            clone[names.children] = children;
          checked.push(clone);
        } else if (children.length) {
          const clone = { ...item };
          clone[names.children] = children;
          checked.push(clone);
        }
      });
      return checked;
    };
    return build(this.options.data);
  }

  setChecked(checkedId) {
    const values = new Set(
      (Array.isArray(checkedId) ? checkedId : [checkedId]).map(String),
    );

    this.$rootElem.find('input[type="checkbox"]')
      .prop('checked', false)
      .prop('indeterminate', false);

    this.$rootElem.find('input[type="checkbox"]').each((_, input) => {
      if (input.disabled || !values.has(String(input.value))) return;
      input.checked = true;
      this.#setDescendantChecked($(input).closest('li'), true);
    });

    this.#syncCheckboxTree();
    return this;
  }

  #initializeCheckboxTree() {
    if (!this.options.showCheckbox) return;

    const inheritChecked = ($node, inheritedChecked = false) => {
      const $checkbox = getNodeCheckbox($node);
      if (inheritedChecked && $checkbox.length && !$checkbox.prop('disabled')) {
        $checkbox.prop('checked', true).prop('indeterminate', false);
      }

      const selected = $checkbox.length
        ? $checkbox.prop('checked')
        : inheritedChecked;
      getNodeChildren($node).each((_, child) => {
        inheritChecked($(child), Boolean(selected));
      });
    };

    this.$rootElem.children('li').each((_, node) => inheritChecked($(node)));
    this.#syncCheckboxTree();
  }

  #setDescendantChecked($node, checked) {
    $node.find('input[type="checkbox"]').each((_, input) => {
      if (input.disabled) return;
      input.checked = checked;
      input.indeterminate = false;
      const item = $(input).closest('li').data('item');
      if (item) item.checked = checked;
    });
  }

  #syncCheckboxTree() {
    if (!this.options.showCheckbox || !this.$rootElem) return;

    const syncNode = ($node) => {
      const $children = getNodeChildren($node);
      $children.each((_, child) => syncNode($(child)));

      const $checkbox = getNodeCheckbox($node);
      if (!$checkbox.length) return;

      const childCheckboxes = $children
        .map((_, child) => getNodeCheckbox($(child))[0])
        .get()
        .filter((input) => input && !input.disabled);

      if (childCheckboxes.length) {
        const allChecked = childCheckboxes.every(
          (input) => input.checked && !input.indeterminate,
        );
        const someChecked = childCheckboxes.some(
          (input) => input.checked || input.indeterminate,
        );
        $checkbox.prop('checked', allChecked);
        $checkbox.prop('indeterminate', someChecked && !allChecked);
      }

      const item = $node.data('item');
      if (item) item.checked = $checkbox.prop('checked');
    };

    this.$rootElem.children('li').each((_, node) => syncNode($(node)));
  }

  #bindEvents() {
    const options = this.options;
    const $root = this.$rootElem;
    const namespace = Tree.CONST.EVENT_NAMESPACE;
    $root.off(namespace);

    $root.on('change' + namespace, 'input[type="checkbox"]', (event) => {
      const input = event.currentTarget;
      const $node = $(input).closest('li');
      const item = $node.data('item');
      this.#setDescendantChecked($node, input.checked);
      this.#syncCheckboxTree();

      const params = {
        instance: this,
        options,
        data: item,
        checked: input.checked,
        elem: input,
      };
      options.onCheckChange?.(params);
      lay.event.call(
        input,
        'tree',
        'checkbox(' + $root.attr('lay-filter') + ')',
        params,
      );
    });

    $root.on(
      'click' + namespace,
      [
        'li > details > summary',
        'li > [data-tree-row] > details > summary',
        'li > label:not([data-tree-checkbox])',
        'li > a:not([data-tree-action])',
        'li > button:not([data-tree-action])',
        'li > div a',
        'li > div button:not([data-tree-action])',
      ].join(', '),
      (event) => {
        const $button = $(event.currentTarget);
        const $node = $button.closest('li');
        const item = $node.data('item');
        if (!item || item.disabled) return;

        const params = {
          instance: this,
          options,
          data: item,
          elem: $button,
          e: event,
        };
        const result = options.click?.(params);
        options.onClick?.(params);
        lay.event.call(
          $button[0],
          'tree',
          'click(' + $root.attr('lay-filter') + ')',
          params,
        );
        if (result === false) event.preventDefault();
      },
    );

    $root.on('click' + namespace, '[data-tree-action]', (event) => {
      const action = event.currentTarget.getAttribute('data-tree-action');
      const $node = $(event.currentTarget).closest('li');
      const item = $node.data('item');
      options.onEdit?.({
        instance: this,
        options,
        data: item,
        action,
        elem: $node,
      });
      lay.event.call(
        event.currentTarget,
        'tree',
        action + '(' + $root.attr('lay-filter') + ')',
        {
          instance: this,
          options,
          data: item,
          action,
          elem: $node,
        },
      );
    });

    $root.find('details').each((_, elem) => {
      const listener = () => {
        const item = $(elem).closest('li').data('item');
        if (item) item.spread = elem.open;
        lay.event.call(
          elem,
          'tree',
          'spread(' + $root.attr('lay-filter') + ')',
          {
            instance: this,
            options,
            data: item,
            spread: elem.open,
          },
        );
      };
      const previous = elem.__layTreeToggleListener;
      if (previous) elem.removeEventListener('toggle', previous);
      elem.__layTreeToggleListener = listener;
      elem.addEventListener('toggle', listener);
    });
  }
}

export { Tree as tree };
