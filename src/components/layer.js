/**
 * layer
 * Browser-native dialog, toast and tooltip APIs styled with daisyUI.
 *
 * Public method names remain familiar to Layui consumers, but the old
 * hand-built layer DOM, drag handles, skins and animation CSS are removed.
 */
import { lay } from '../core/lay.js';
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';

const instances = new Map();
const defaults = {
  type: 0,
  title: true,
  shade: 0.3,
  shadeClose: false,
  closeBtn: 1,
  area: 'auto',
  maxWidth: 560,
  time: 0,
  btn: [i18n.$t('layer.confirm')],
};

const getLayerDocument = () => {
  // In the documentation shell, component pages run inside an auto-sized iframe.
  // Mount viewport-level layers in the parent document so they center against
  // the visible application viewport rather than the iframe's full content height.
  try {
    if (window.parent !== window && window.parent.document?.body) {
      return window.parent.document;
    }
  } catch {
    // Cross-origin embedding: keep the layer inside its own document.
  }
  return document;
};

const ensureLayerStyles = (targetDocument) => {
  if (targetDocument.getElementById('lay-layer-runtime-styles')) return;
  const style = targetDocument.createElement('style');
  style.id = 'lay-layer-runtime-styles';
  style.textContent = `
    dialog.modal[id^="lay-layer-"]::backdrop {
      background-color: var(--lay-layer-shade-color, #000);
      opacity: var(--lay-layer-shade-opacity, 0.3);
    }
  `;
  targetDocument.head.append(style);
};

const applyShade = (dialog, config, targetDocument) => {
  const shade = config.shade;
  const enabled = shade !== false && shade !== 0 && shade != null;
  if (!enabled) return false;

  let opacity = 0.3;
  let color = '#000';
  if (Array.isArray(shade)) {
    opacity = Number(shade[0] ?? 0.3);
    color = shade[1] || color;
  } else if (typeof shade === 'number') {
    opacity = shade;
  }
  opacity = Math.max(0, Math.min(1, Number.isFinite(opacity) ? opacity : 0.3));

  ensureLayerStyles(targetDocument);
  dialog.style.setProperty('--lay-layer-shade-color', color);
  dialog.style.setProperty('--lay-layer-shade-opacity', String(opacity));
  return true;
};

const toElement = (value) => {
  if (value?.jquery) return value[0] || null;
  if (value?.nodeType) return value;
  return null;
};

const appendContent = ($target, content) => {
  if (content?.jquery) {
    $target.append(content);
  } else if (content?.nodeType) {
    $target.append(content);
  } else {
    $target.html(content == null ? '' : String(content));
  }
};

const normalizeType = (type) => {
  if (typeof type === 'number') {
    return ['dialog', 'page', 'iframe', 'loading', 'tips'][type] || 'dialog';
  }
  return type || 'dialog';
};

const removeInstance = (index, invokeEnd = true) => {
  const instance = instances.get(index);
  if (!instance) return;

  clearTimeout(instance.timer);
  instance.cleanup?.();
  if (instance.dialog?.open) instance.dialog.close();
  if (instance.popoverOpen && instance.elem?.matches(':popover-open')) {
    instance.elem.hidePopover();
  }
  instance.elem?.remove();
  instances.delete(index);

  if (invokeEnd) instance.config.end?.();
};

const buildTitle = (config) => {
  if (config.title === false || config.title === null) return null;
  if (config.title === true || config.title === undefined) {
    return i18n.$t('layer.defaultTitle');
  }
  if (Array.isArray(config.title)) return config.title[0];
  return config.title;
};

const applyArea = (box, config) => {
  if (Array.isArray(config.area)) {
    if (config.area[0]) box.style.width = config.area[0];
    if (config.area[1]) box.style.height = config.area[1];
  } else if (typeof config.area === 'string' && config.area !== 'auto') {
    box.style.width = config.area;
  } else if (config.maxWidth) {
    box.style.maxWidth =
      typeof config.maxWidth === 'number'
        ? config.maxWidth + 'px'
        : config.maxWidth;
  }
};

const layer = {
  index: 0,
  cache: { ...defaults },

  config(options = {}) {
    Object.assign(defaults, options);
    this.cache = { ...defaults };
    return this;
  },

  ready(callback) {
    if (typeof callback === 'function') callback();
    return this;
  },

  open(options = {}) {
    const config = { ...defaults, ...options };
    const layerDocument = getLayerDocument();
    const index = lay.autoIncrementer('layer');
    const type = normalizeType(config.type);
    this.index = index;

    const dialog = layerDocument.createElement('dialog');
    dialog.className = 'modal';
    dialog.id = 'lay-layer-' + index;
    dialog.dataset.layerType = type;

    const box = layerDocument.createElement('div');
    box.className = 'modal-box space-y-4';
    box.tabIndex = -1;
    applyArea(box, config);
    if (Array.isArray(config.title) && config.title[1]) {
      box.style.cssText += config.title[1];
    }

    const title = buildTitle(config);
    if (title !== null) {
      const header = layerDocument.createElement('header');
      header.className = 'flex min-w-0 items-center justify-between gap-4';

      const heading = layerDocument.createElement('h3');
      heading.className = 'text-lg font-bold';
      heading.innerHTML = String(title);
      header.append(heading);

      if (config.closeBtn !== false && config.closeBtn !== 0) {
        const closeButton = layerDocument.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'btn btn-sm btn-circle btn-ghost';
        closeButton.setAttribute('aria-label', 'Close dialog');
        closeButton.title = '关闭';
        closeButton.textContent = '×';
        closeButton.addEventListener('click', () => {
          const result = config.cancel?.(index, $(dialog));
          if (result !== false) removeInstance(index);
        });
        header.append(closeButton);
      }
      box.append(header);
    }

    const body = layerDocument.createElement('div');
    if (type === 'iframe') {
      const frame = layerDocument.createElement('iframe');
      frame.title = config.iframeTitle || String(title || 'Embedded content');
      frame.src = Array.isArray(config.content)
        ? config.content[0]
        : config.content || 'about:blank';
      frame.className = 'w-full border-0';
      frame.style.height = config.height || '60vh';
      body.append(frame);
    } else if (type === 'loading') {
      const spinner = layerDocument.createElement('span');
      spinner.className = 'loading loading-spinner loading-lg';
      spinner.setAttribute('aria-label', 'Loading');
      const loading = layerDocument.createElement('div');
      loading.className = 'flex justify-center p-4';
      loading.append(spinner);
      body.append(loading);
    } else {
      appendContent($(body), config.content);
    }
    box.append(body);

    const buttons =
      config.btn === false
        ? []
        : Array.isArray(config.btn)
          ? config.btn
          : config.btn == null
            ? []
            : [config.btn];

    if (buttons.length) {
      const footer = layerDocument.createElement('div');
      footer.className = 'modal-action';
      buttons.forEach((label, buttonIndex) => {
        const button = layerDocument.createElement('button');
        button.type = 'button';
        button.className = 'btn' + (buttonIndex === 0 ? ' btn-primary' : '');
        button.textContent = String(label);
        button.addEventListener('click', () => {
          const callback =
            buttonIndex === 0 ? config.yes : config['btn' + (buttonIndex + 1)];
          const result = callback?.(index, $(dialog), buttonIndex);
          if (result !== false) removeInstance(index);
        });
        footer.append(button);
      });
      box.append(footer);
    }

    dialog.append(box);
    dialog.addEventListener('cancel', (event) => {
      const result = config.cancel?.(index, $(dialog));
      if (result === false) event.preventDefault();
      else removeInstance(index);
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog || !config.shadeClose) return;
      const result = config.cancel?.(index, $(dialog));
      if (result !== false) removeInstance(index);
    });

    layerDocument.body.append(dialog);
    const instance = { index, type, dialog, elem: dialog, box, body, config };
    instances.set(index, instance);

    if (applyShade(dialog, config, layerDocument)) {
      dialog.showModal();
    } else {
      // No shade: keep the layer interactive without creating a modal backdrop.
      dialog.style.backgroundColor = 'transparent';
      dialog.style.pointerEvents = 'none';
      box.style.pointerEvents = 'auto';
      dialog.show();
    }

    if (config.time > 0) {
      instance.timer = setTimeout(() => removeInstance(index), config.time);
    }

    config.success?.(index, $(dialog));
    return index;
  },

  alert(content, options, yes) {
    const callback = typeof options === 'function' ? options : yes;
    const config = typeof options === 'function' ? {} : options || {};
    return this.open({
      ...config,
      content,
      btn: config.btn || [i18n.$t('layer.confirm')],
      yes: callback,
    });
  },

  confirm(content, options, yes, cancel) {
    let config;
    if (typeof options === 'function') {
      cancel = yes;
      yes = options;
      config = {};
    } else {
      config = options || {};
    }
    return this.open({
      ...config,
      content,
      btn: config.btn || [i18n.$t('layer.confirm'), i18n.$t('layer.cancel')],
      yes,
      btn2: cancel,
    });
  },

  msg(content, options, end) {
    const config =
      typeof options === 'function'
        ? { end: options }
        : { ...(options || {}), end: end || options?.end };
    const layerDocument = getLayerDocument();
    const index = lay.autoIncrementer('layer');
    const toast = layerDocument.createElement('div');
    toast.className = 'toast toast-center toast-middle';
    toast.id = 'lay-layer-' + index;
    // Render notifications in the browser top layer so dialogs, transformed
    // ancestors and overflow clipping cannot hide the toast.
    if ('showPopover' in layerDocument.defaultView.HTMLElement.prototype) {
      toast.setAttribute('popover', 'manual');
    }

    const alert = layerDocument.createElement('div');
    const icon = config.icon;
    const alertType =
      icon === 1
        ? 'alert-success'
        : icon === 2
          ? 'alert-warning'
          : icon === 5
            ? 'alert-error'
            : 'alert-info';
    alert.className = 'alert ' + alertType;
    alert.setAttribute('role', 'status');
    appendContent($(alert), content);
    toast.append(alert);
    layerDocument.body.append(toast);

    const instance = { index, type: 'toast', elem: toast, config };
    instances.set(index, instance);
    if (toast.hasAttribute('popover')) {
      try {
        toast.showPopover();
        instance.popoverOpen = true;
      } catch {
        // Keep the daisyUI toast in the document if Popover API is unavailable
        // or temporarily rejects opening it.
        toast.removeAttribute('popover');
      }
    }
    if (config.time !== 0) {
      instance.timer = setTimeout(
        () => removeInstance(index),
        Number(config.time) > 0 ? Number(config.time) : 3000,
      );
    }
    return index;
  },

  load(icon, options = {}) {
    const config = {
      ...options,
      title: false,
      btn: false,
      closeBtn: false,
      time: 0,
      shade: false,
      content:
        '<span class="loading loading-spinner loading-lg" aria-label="Loading"></span>',
    };
    return this.open(config);
  },

  tips(content, follow, options = {}) {
    const target = toElement(follow) || $(follow)[0];
    if (!target) return this.msg(content, options);

    const index = lay.autoIncrementer('layer');
    const [direction = 'top', align] = String(options.placement || 'top').split('-');
    const allowedDirections = new Set(['top', 'bottom', 'left', 'right']);
    const allowedAlignments = new Set(['start', 'center', 'end']);
    const placement = allowedDirections.has(direction) ? direction : 'top';

    // daisyUI's tooltip component owns tooltip visibility, position and theme.
    // Wrap the trigger so rich HTML content uses the documented tooltip-content part.
    const wrapper = document.createElement('span');
    wrapper.className = [
      'tooltip',
      'tooltip-open',
      'tooltip-' + placement,
      allowedAlignments.has(align) ? 'tooltip-' + align : '',
    ].filter(Boolean).join(' ');
    if (['block', 'flex', 'grid', 'table'].includes(getComputedStyle(target).display)) {
      wrapper.classList.add('block');
    }

    const tooltip = document.createElement('span');
    tooltip.className = 'tooltip-content';
    tooltip.id = 'lay-layer-' + index + '-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    appendContent($(tooltip), content);

    const originalDescribedBy = target.getAttribute('aria-describedby');
    wrapper.append(tooltip);
    if (target.parentNode) {
      target.parentNode.insertBefore(wrapper, target);
    } else {
      document.body.append(wrapper);
    }
    wrapper.append(target);
    target.setAttribute(
      'aria-describedby',
      [originalDescribedBy, tooltip.id].filter(Boolean).join(' '),
    );

    const instance = {
      index,
      type: 'tips',
      elem: wrapper,
      config: options,
      cleanup: () => {
        if (originalDescribedBy === null) target.removeAttribute('aria-describedby');
        else target.setAttribute('aria-describedby', originalDescribedBy);
        wrapper.replaceWith(target);
      },
    };
    instances.set(index, instance);
    if (options.time !== 0) {
      instance.timer = setTimeout(
        () => removeInstance(index),
        Number(options.time) > 0 ? Number(options.time) : 3000,
      );
    }
    return index;
  },

  close(index, callback) {
    removeInstance(index);
    if (typeof callback === 'function') callback();
  },

  closeAll(type, callback) {
    if (typeof type === 'function') {
      callback = type;
      type = undefined;
    }
    const selected = [...instances.values()].filter(
      (item) => !type || item.type === normalizeType(type),
    );
    selected.forEach((item) => removeInstance(item.index));
    if (!selected.length) callback?.();
  },

  closeLast(type, callback) {
    const selected = [...instances.values()].reverse().find((item) => {
      if (!type) return true;
      return Array.isArray(type)
        ? type.includes(item.type)
        : item.type === normalizeType(type);
    });
    if (!selected) {
      callback?.();
      return;
    }
    this.close(selected.index, callback);
  },

  title(index, title) {
    const instance = instances.get(index);
    const heading = instance?.box?.querySelector('header h3');
    if (heading) heading.innerHTML = String(title);
    return this;
  },

  style(index, css) {
    const instance = instances.get(index);
    const target = instance?.box || instance?.elem;
    if (!target) return this;
    if (typeof css === 'string') target.style.cssText += css;
    else Object.assign(target.style, css || {});
    return this;
  },

  min(index) {
    const instance = instances.get(index);
    if (instance?.dialog) instance.dialog.dataset.minimized = 'true';
    return this;
  },

  restore(index) {
    const instance = instances.get(index);
    if (instance?.dialog) delete instance.dialog.dataset.minimized;
    return this;
  },

  full(index) {
    const instance = instances.get(index);
    if (instance?.box) {
      instance.box.style.width = '100vw';
      instance.box.style.height = '100vh';
      instance.box.style.maxWidth = '100vw';
      instance.box.style.maxHeight = '100vh';
    }
    return this;
  },

  getChildFrame(selector, index) {
    const instance = instances.get(index);
    const frame = instance?.body?.querySelector('iframe');
    if (!frame?.contentDocument) return $();
    return $(frame.contentDocument).find(selector);
  },

  getFrameIndex(windowName) {
    for (const item of instances.values()) {
      const frame = item.body?.querySelector('iframe');
      if (frame?.contentWindow?.name === windowName) return item.index;
    }
    return -1;
  },

  iframeAuto(index) {
    const instance = instances.get(index);
    const frame = instance?.body?.querySelector('iframe');
    if (frame?.contentDocument?.body) {
      frame.style.height = frame.contentDocument.body.scrollHeight + 'px';
    }
    return this;
  },

  iframeSrc(index, src) {
    const instance = instances.get(index);
    const frame = instance?.body?.querySelector('iframe');
    if (frame && src !== undefined) frame.src = src;
    return this;
  },

  prompt(options = {}, yes) {
    if (typeof options === 'function') {
      yes = options;
      options = {};
    }
    const config = { ...options };
    const inputType =
      { 0: 'text', 1: 'password', 2: 'textarea' }[config.formType] ||
      config.formType ||
      'text';
    const field =
      inputType === 'textarea'
        ? '<textarea class="textarea" id="lay-prompt-value"></textarea>'
        : '<input class="input" id="lay-prompt-value" type="' +
          inputType +
          '">';
    const index = this.open({
      ...config,
      content: field,
      btn: config.btn || [i18n.$t('layer.confirm'), i18n.$t('layer.cancel')],
      yes: (layerIndex, dialog) => {
        const value = dialog.find('#lay-prompt-value').val();
        return yes?.(value, layerIndex, dialog);
      },
    });
    return index;
  },

  tab(options = {}) {
    const tabs = options.tab || [];
    const $root = $('<div class="tabs tabs-border">');
    const $panels = $('<div class="tab-content">');

    tabs.forEach((item, index) => {
      const $button = $('<button type="button" class="tab">')
        .text(item.title || '')
        .toggleClass('tab-active', index === 0)
        .attr('role', 'tab')
        .on('click', () => {
          $root.children().removeClass('tab-active');
          $button.addClass('tab-active');
          $panels
            .children()
            .prop('hidden', true)
            .eq(index)
            .prop('hidden', false);
        });
      const $panel = $('<div role="tabpanel">')
        .html(item.content || '')
        .prop('hidden', index !== 0);
      $root.append($button);
      $panels.append($panel);
    });

    return this.open({
      ...options,
      content: $('<div>').append($root, $panels),
    });
  },

  photos(options = {}) {
    const data = options.photos?.data || [];
    if (!data.length) return this.msg(i18n.$t('layer.photos.noData'));

    let index = Math.max(
      0,
      Math.min(data.length - 1, options.photos.start || 0),
    );
    const $view = $('<div class="flex flex-col gap-4">');
    const $image = $(
      '<img alt="" class="block max-w-full max-h-[70vh] mx-auto object-contain">',
    );
    const $caption = $('<p class="text-center">');
    const $actions = $('<div class="modal-action">');
    const $prev = $('<button type="button" class="btn">').text('‹');
    const $next = $('<button type="button" class="btn">').text('›');

    const render = () => {
      const item = data[index];
      $image.attr('src', item.src || item.thumb || '');
      $image.attr('alt', item.alt || item.title || '');
      $caption.text(item.alt || item.title || '');
    };
    $prev.on('click', () => {
      index = (index - 1 + data.length) % data.length;
      render();
    });
    $next.on('click', () => {
      index = (index + 1) % data.length;
      render();
    });
    $actions.append($prev, $caption, $next);
    $view.append($image, $actions);
    render();
    return this.open({
      ...options,
      content: $view,
      title: options.title ?? false,
      btn: false,
    });
  },
};

export { layer };
