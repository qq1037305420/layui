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
import { computePosition, offset, flip, shift } from '@floating-ui/dom';

const instances = new Map();
const defaults = {
  type: 0,
  title: true,
  shade: true,
  shadeClose: false,
  closeBtn: 1,
  area: 'auto',
  maxWidth: 560,
  time: 0,
  btn: [i18n.$t('layer.confirm')],
  zIndex: 1000,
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
    const index = lay.autoIncrementer('layer');
    const type = normalizeType(config.type);
    this.index = index;

    const dialog = document.createElement('dialog');
    dialog.className = 'modal';
    dialog.id = 'lay-layer-' + index;
    dialog.dataset.layerType = type;
    dialog.style.zIndex = String(config.zIndex + index);

    const box = document.createElement('div');
    box.className = 'modal-box';
    box.tabIndex = -1;
    applyArea(box, config);
    if (Array.isArray(config.title) && config.title[1]) {
      box.style.cssText += config.title[1];
    }

    const title = buildTitle(config);
    if (title !== null) {
      const header = document.createElement('header');
      header.className = 'modal-title';
      Object.assign(header.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        minHeight: '2.5rem',
        marginBottom: '1rem',
      });

      const heading = document.createElement('h3');
      heading.className = 'layui-modal-heading';
      heading.innerHTML = String(title);
      Object.assign(heading.style, {
        minWidth: '0',
        margin: '0',
        fontSize: '1.25rem',
        fontWeight: '700',
        lineHeight: '1.5',
      });
      header.append(heading);

      if (config.closeBtn !== false && config.closeBtn !== 0) {
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'btn btn-sm btn-circle btn-ghost';
        closeButton.setAttribute('aria-label', 'Close dialog');
        closeButton.title = '关闭';
        closeButton.textContent = '×';
        Object.assign(closeButton.style, {
          flex: 'none',
          marginLeft: 'auto',
          alignSelf: 'center',
        });
        closeButton.addEventListener('click', () => {
          const result = config.cancel?.(index, $(dialog));
          if (result !== false) removeInstance(index);
        });
        header.append(closeButton);
      }
      box.append(header);
    }

    const body = document.createElement('section');
    body.className = 'modal-content';
    if (type === 'iframe') {
      const frame = document.createElement('iframe');
      frame.title = config.iframeTitle || String(title || 'Embedded content');
      frame.src = Array.isArray(config.content)
        ? config.content[0]
        : config.content || 'about:blank';
      frame.style.width = '100%';
      frame.style.height = config.height || '60vh';
      frame.style.border = '0';
      body.append(frame);
    } else if (type === 'loading') {
      const spinner = document.createElement('span');
      spinner.className = 'loading loading-spinner loading-lg';
      spinner.setAttribute('aria-label', 'Loading');
      body.append(spinner);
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
      const footer = document.createElement('footer');
      footer.className = 'modal-action';
      Object.assign(footer.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '.5rem',
        marginTop: '1.5rem',
      });
      buttons.forEach((label, buttonIndex) => {
        const button = document.createElement('button');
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

    document.body.append(dialog);
    const instance = { index, type, dialog, elem: dialog, box, body, config };
    instances.set(index, instance);

    if (config.shade === false) dialog.show();
    else dialog.showModal();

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
    const index = lay.autoIncrementer('layer');
    const toast = document.createElement('div');
    toast.className = 'toast toast-center toast-middle';
    toast.id = 'lay-layer-' + index;

    const alert = document.createElement('div');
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
    document.body.append(toast);

    const instance = { index, type: 'toast', elem: toast, config };
    instances.set(index, instance);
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
    const tip = document.createElement('div');
    tip.className = 'alert alert-info layer-tooltip';
    tip.setAttribute('role', 'tooltip');
    appendContent($(tip), content);
    document.body.append(tip);

    const instance = {
      index,
      type: 'tips',
      elem: tip,
      config: options,
    };
    instances.set(index, instance);

    const placement = options.placement || 'top';
    const update = () =>
      computePosition(target, tip, {
        placement,
        strategy: 'fixed',
        middleware: [offset(8), flip(), shift({ padding: 8 })],
      }).then(({ x, y, strategy }) => {
        Object.assign(tip.style, {
          position: strategy,
          left: x + 'px',
          top: y + 'px',
        });
      });

    update();
    const onResize = () => update();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    instance.cleanup = () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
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
    const heading = instance?.box?.querySelector('.modal-title h3');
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
        ? '<textarea class="textarea textarea-bordered" id="lay-prompt-value"></textarea>'
        : '<input class="input input-bordered" id="lay-prompt-value" type="' +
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
    const $view = $('<div class="layer-photo-view">');
    const $image = $(
      '<img alt="" style="display:block;max-width:100%;max-height:70vh;margin:auto;">',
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
