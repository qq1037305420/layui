/**
 * flow
 * Infinite loading based on native IntersectionObserver and daisyUI controls.
 */
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Flow extends Component {
  static componentName = 'flow';

  static options = {
    elem: '[data-lay-component="flow"]',
    mb: 50,
    isAuto: true,
    moreText: '',
    end: '',
    direction: 'bottom',
    scrollElem: null,
    isLazyimg: false,
  };

  render() {
    const options = this.options;
    const $root = options.$elem;
    if (!$root.length) return;

    this.page = 0;
    this.locked = false;
    this.finished = false;
    this.$rootElem = $root.attr('data-lay-component', 'flow');
    this.$sentinel = $('<div class="flex items-center justify-center gap-3 min-h-12 p-3" aria-live="polite">');
    this.$moreButton = $('<button type="button" class="btn btn-ghost">');
    this.$status = $('<span class="text-sm opacity-70">');
    this.$sentinel.append(this.$status, this.$moreButton);

    if (options.direction === 'top') $root.prepend(this.$sentinel);
    else $root.append(this.$sentinel);

    this.$moreButton.on('click', () => this.#loadNext());
    this.#setIdle();

    const scrollRoot =
      options.scrollElem && options.scrollElem !== document
        ? $(options.scrollElem)[0]
        : null;

    this.observer?.disconnect();
    this.observer = null;
    if (options.isAuto && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.#loadNext();
          }
        },
        {
          root: scrollRoot,
          rootMargin: (Number(options.mb) || 50) + 'px',
          threshold: 0,
        },
      );
      this.observer.observe(this.$sentinel[0]);
    }
  }

  destroy() {
    this.observer?.disconnect();
    this.$sentinel?.remove();
    super.destroy();
  }

  #setIdle() {
    if (this.finished) {
      this.$moreButton
        .prop('disabled', true)
        .text(this.options.end || i18n.$t('flow.noMore'));
      this.$status.empty();
      return;
    }

    this.$moreButton
      .prop('disabled', false)
      .text(this.options.moreText || i18n.$t('flow.loadMore'));
    this.$status.empty();
  }

  #setLoading() {
    this.$moreButton.prop('disabled', true).text(i18n.$t('flow.loading'));
    this.$status
      .empty()
      .append(
        $(
          '<span class="loading loading-spinner loading-sm" aria-label="Loading">',
        ),
      );
  }

  #loadNext() {
    if (this.locked || this.finished) return;
    this.locked = true;
    this.#setLoading();
    const page = ++this.page;
    const next = (content, status) => {
      const html = content?.jquery ? content : $(content);
      if (this.options.direction === 'top') {
        this.$sentinel.after(html);
      } else {
        this.$sentinel.before(html);
      }

      this.finished = status === 0 || status === true;
      this.locked = false;
      this.#setIdle();

      if (this.options.isLazyimg) {
        Flow.lazyimg({
          elem: this.options.$elem.find('img[lay-src]'),
          scrollElem: this.options.scrollElem,
          id: this.options.id,
        });
      }

      this.options.onNext?.({ instance: this, options: this.options, page });
    };

    this.options.done?.({
      instance: this,
      options: this.options,
      page,
      next,
    });
  }

  static lazyimg(options = {}) {
    const $images = options.elem
      ? $(options.elem)
      : $(options.scrollElem || document).find('img[lay-src]');

    const load = (image) => {
      const src = image.getAttribute('lay-src');
      if (!src) return;
      image.src = src;
      image.loading = 'lazy';
      image.removeAttribute('lay-src');
    };

    if (!('IntersectionObserver' in window)) {
      $images.each((_, image) => load(image));
      return () => {};
    }

    const root =
      options.scrollElem && options.scrollElem !== document
        ? $(options.scrollElem)[0]
        : null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          load(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { root, rootMargin: '100px' },
    );

    $images.each((_, image) => observer.observe(image));
    return () => observer.disconnect();
  }
}

export { Flow as flow };
