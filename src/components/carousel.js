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
        .children('[data-carousel-frame]')
        .find('>.carousel>.carousel-item')
        .children();
    }
    this.$itemElem = $items;

    options.index = Math.max(
      0,
      Math.min($items.length - 1, Number(options.index) || 0),
    );
    options.interval = Math.max(800, Number(options.interval) || 3000);

    const $root = $('<div class="carousel carousel-center">')
      .attr('data-lay-arrow', options.arrow)
      .attr('data-lay-indicator', options.indicator);

    if (options.full) {
      $root.css({
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 9999,
      });
    } else {
      $root.css({ width: options.width, height: options.height });
    }

    $items.each((index, item) => {
      const $item = $('<div class="carousel-item">')
        .css({ width: '100%', height: '100%', 'scroll-snap-align': 'start' })
        .append($(item).detach());
      $root.append($item);
    });

    this.$rootElem = $root;
    this.$itemElem = $root.children('.carousel-item');

    const $wrapper = $('<div class="relative w-full h-full overflow-hidden rounded-box" data-carousel-frame>').css({
      position: 'relative',
      width: '100%',
      height: '100%',
    });
    $wrapper.append($root);

    if (this.$itemElem.length > 1 && options.arrow !== 'none') {
      const $arrows = $('<div class="absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-between px-3 pointer-events-none">').css({
        position: 'absolute',
        inset: '50% 0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        padding: '0 0.75rem',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
      });
      $('<button type="button" class="btn btn-circle btn-sm">')
        .text('‹')
        .attr('aria-label', 'Previous slide')
        .css('pointer-events', 'auto')
        .on('click', () => this.#moveTo(this.prevIndex()))
        .appendTo($arrows);
      $('<button type="button" class="btn btn-circle btn-sm">')
        .text('›')
        .attr('aria-label', 'Next slide')
        .css('pointer-events', 'auto')
        .on('click', () => this.#moveTo(this.nextIndex()))
        .appendTo($arrows);
      $wrapper.append($arrows);
    }

    if (this.$itemElem.length > 1 && options.indicator !== 'none') {
      const $indicators = $('<div class="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">').css({
        position: 'absolute',
        bottom: '0.75rem',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '0.375rem',
      });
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
      $wrapper.append($indicators);
      this.$indicators = $indicators;
    }

    $container.empty().append($wrapper);
    this.$wrapper = $wrapper;
    this.#syncActive();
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
    super.destroy();
  }

  #moveTo(index) {
    if (!this.$itemElem?.length) return;
    const options = this.options;
    const previous = options.index;
    const target = Number(index);
    const next = Number.isFinite(target)
      ? Math.max(0, Math.min(this.$itemElem.length - 1, target))
      : previous;
    if (next === previous) return;

    options.index = next;
    this.$itemElem[next].scrollIntoView?.({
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
        .on('mouseenter.', () => clearInterval(this.timer))
        .on('mouseleave.', () => {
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
