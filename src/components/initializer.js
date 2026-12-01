/**
 * initializer
 * Initialize declaratively opted-in native components.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';
import { menu } from './menu.js';
import { nav } from './nav.js';
import { breadcrumb } from './breadcrumb.js';
import { collapse } from './collapse.js';
import { progress } from './progress.js';
import { form } from './form.js';
import { tabs } from './tabs.js';

const components = {
  menu: { component: menu, selector: '[data-lay-component="menu"]' },
  nav: { component: nav, selector: '[data-lay-component="nav"]' },
  breadcrumb: {
    component: breadcrumb,
    selector: '[data-lay-component="breadcrumb"]',
  },
  collapse: {
    component: collapse,
    selector: '[data-lay-component="collapse"]',
  },
  progress: {
    component: progress,
    selector: '[data-lay-component="progress"]',
  },
  form: { component: form, selector: '.lay-form' },
  tabs: { component: tabs, selector: '[data-lay-component="tabs"]' },
};

export class Initializer {
  /**
   * Initialize components in the provided scope.
   * @param {{elem?: string|Element|JQuery}} [options]
   * @returns {typeof Initializer}
   */
  static render(options = {}) {
    const $container = options.elem ? $(options.elem) : null;

    for (const { component, selector } of Object.values(components)) {
      const $elem = $container
        ? $container.find(selector).addBack(selector)
        : $(selector);

      if (!$elem.length) continue;

      if (component === form) {
        component.render($elem);
        continue;
      }

      $elem.each((_, elem) => component.render({ elem }));
    }

    return this;
  }
}

lay.use(function () {
  Initializer.render();
});

export { Initializer as initializer };
