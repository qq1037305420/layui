/**
 * carousel
 * Scroll-snap carousel using daisyUI structure and native browser scrolling.
 */
import { $ } from 'jquery';
import { Component } from '../core/component.js';

export class Carousel extends Component {
  static componentName = 'carousel';

  static options = {
    width: '600px',
    height: '280px',
    full: false,
    arrow: 'hover',
    indicator: 'inside',
    autoplay: true,
    interval: 3000,
    anim: '',
    trigger: 'click',
    index: 0,
  };

  static {
    this.delegateInstanceMethods(['goto', 'prevIndex', 'nextIndex']);
  }

  render() {
    const options = this.options;
    const $container = options.$elem;
    let $items = $container.find('>*[carousel-item]>*');
    if (!$items.length) {
      $items = $container
        .find('[data-carousel-frame] > .carousel > .carousel-item')
        .children();
    }
    this.$itemElem = $items;

    options.index = Math.max(
      0,
      Math.min($items.length - 1, Number(options.index) || 0),
    );
    options.interval = Math.max(800, Number(options.interval) || 3000);

    if (this.$dialog?.[0]?.open) this.$dialog[0].close();
    this.$dialog?.remove();
    this.$dialog = null;

    const $root = $('<div class="carousel carousel-start w-full">');
    if (options.full) {
      $root.addClass('h-full min-h-0');
    } else {
      // Dimensions are API configuration, not a second carousel skin.
      $root.css({ width: options.width, height: options.height });
    }

    $items.each((_, item) => {
      const $item = $('<div class="carousel-item h-full w-full shrink-0">')
        .append($(item).detach());
      $root.append($item);
    });

    this.$rootElem = $root;
    this.$itemElem = $root.children('.carousel-item');

    const $wrapper = $('<div class="relative w-full" data-carousel-frame>');
    if (options.full) {
      $wrapper.addClass('flex-1 min-h-0');
    } else if (options.height) {
      $wrapper.css('height', options.height);
    }
    $wrapper.append($root);

    if (this.$itemElem.length > 1 && options.arrow !== 'none') {
      const hoverClass = options.arrow === 'hover'
        ? 'opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100'
        : '';
      $wrapper.addClass('group');
      const $arrows = $('<div class="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-3">');
      $('<button type="button" class="btn btn-circle btn-sm btn-primary pointer-events-auto">')
        .text('‹')
        .attr('aria-label', 'Previous slide')
        .addClass(hoverClass)
        .on('click', () => this.#moveTo(this.prevIndex()))
        .appendTo($arrows);
      $('<button type="button" class="btn btn-circle btn-sm btn-primary pointer-events-auto">')
        .text('›')
        .attr('aria-label', 'Next slide')
        .addClass(hoverClass)
        .on('click', () => this.#moveTo(this.nextIndex()))
        .appendTo($arrows);
      $wrapper.append($arrows);
    }

    let $outsideIndicators = null;
    if (this.$itemElem.length > 1 && options.indicator !== 'none') {
      const $indicators = options.indicator === 'outside'
        ? $('<div class="mt-3 flex justify-center gap-2">')
        : $('<div class="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">');
      this.$itemElem.each((index) => {
        $('<button type="button" class="btn btn-xs btn-circle">')
          .toggleClass('btn-primary', index === options.index)
          .attr('aria-label', 'Go to slide ' + (index + 1))
          .attr('aria-current', index === options.index ? 'true' : 'false')
          .on(options.trigger === 'hover' ? 'mouseenter' : 'click', () => {
            this.goto(index);
          })
          .appendTo($indicators);
      });
      if (options.indicator === 'outside') {
        $outsideIndicators = $indicators;
      } else {
        $wrapper.append($indicators);
      }
      this.$indicators = $indicators;
    } else {
      this.$indicators = null;
    }

    $container.empty();

    if (options.full) {
      const $dialog = $('<dialog class="modal">');
      const $box = $(
        '<div class="modal-box relative flex h-dvh w-screen max-w-none max-h-none flex-col rounded-none p-0">',
      );
      const $close = $(
        '<button type="button" class="btn btn-circle btn-ghost absolute right-4 top-4" aria-label="Close carousel">×</button>',
      );
      $box.append($wrapper, $close);
      if ($outsideIndicators) $box.append($outsideIndicators);
      $dialog.append($box);
      $dialog.on('close', () => clearInterval(this.timer));
      $close.on('click', () => $dialog[0].close());
      $container.append($dialog);
      this.$dialog = $dialog;
      $dialog[0].showModal();
    } else {
      $container.append($wrapper);
      if ($outsideIndicators) $container.append($outsideIndicators);
    }

    this.$wrapper = $wrapper;
    this.#syncActive();
    this.$itemElem.eq(options.index)[0]?.scrollIntoView?.({
      behavior: 'auto',
      block: 'nearest',
      inline: 'start',
    });
    this.#bindAutoplay();
  }

  goto(index) {
    this.#moveTo(Number(index));
  }

  prevIndex() {
    if (!this.$itemElem?.length) return 0;
    return (
      (this.options.index - 1 + this.$itemElem.length) % this.$itemElem.length
    );
  }

  nextIndex() {
    if (!this.$itemElem?.length) return 0;
    return (this.options.index + 1) % this.$itemElem.length;
  }

  destroy() {
    clearInterval(this.timer);
    this.$wrapper?.off('.layCarousel');
    if (this.$dialog?.[0]?.open) this.$dialog[0].close();
    this.$dialog?.remove();
    this.$dialog = null;
    super.destroy();
  }

  #moveTo(index) {
    if (!this.$itemElem?.length) return;
    const options = this.options;
    const previous = options.index;
    const requestedIndex = Number(index);
    const next = Number.isFinite(requestedIndex)
      ? Math.max(0, Math.min(this.$itemElem.length - 1, requestedIndex))
      : previous;
    if (next === previous) return;

    options.index = next;
    const target = this.$itemElem[next];
    target?.scrollIntoView?.({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
    this.#syncActive();

    options.change?.({
      index: next,
      prevIndex: previous,
      item: this.$itemElem.eq(next),
    });
  }

  #syncActive() {
    this.$indicators?.children().each((index, item) => {
      $(item)
        .toggleClass('btn-primary', index === this.options.index)
        .attr('aria-current', index === this.options.index ? 'true' : 'false');
    });
  }

  #bindAutoplay() {
    clearInterval(this.timer);
    if (!this.options.autoplay || this.$itemElem.length <= 1) return;

    this.timer = setInterval(
      () => this.#moveTo(this.nextIndex()),
      this.options.interval,
    );
    if (this.options.autoplay !== 'always') {
      this.$wrapper
        .off('.layCarousel')
        .on('mouseenter.layCarousel', () => clearInterval(this.timer))
        .on('mouseleave.layCarousel', () => {
          clearInterval(this.timer);
          this.timer = setInterval(
            () => this.#moveTo(this.nextIndex()),
            this.options.interval,
          );
        });
    }
  }
}

export { Carousel as carousel };
