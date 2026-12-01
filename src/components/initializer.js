/**
 * initializer
 * Initialize opted-in native components by data-lay-component attributes.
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
import { laypage } from './laypage.js';
import { datePicker } from './datePicker.js';
import { dropdown } from './dropdown.js';
import { colorPicker } from './colorPicker.js';
import { slider } from './slider.js';
import { upload } from './upload.js';
import { table } from './table.js';
import { treeTable } from './treeTable.js';
import { tree } from './tree.js';
import { transfer } from './transfer.js';
import { carousel } from './carousel.js';
import { rate } from './rate.js';
import { flow } from './flow.js';
import { floatbar } from './floatbar.js';
import { popup } from './popup.js';
import { code } from './code.js';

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
  form: { component: form, selector: '[data-component="form"]' },
  tabs: { component: tabs, selector: '[data-lay-component="tabs"]' },
  laypage: { component: laypage, selector: '[data-lay-component="laypage"]' },
  datePicker: {
    component: datePicker,
    selector: '[data-lay-component="datePicker"]',
  },
  dropdown: {
    component: dropdown,
    selector: '[data-lay-component="dropdown"]',
  },
  colorPicker: {
    component: colorPicker,
    selector: '[data-lay-component="colorPicker"]',
  },
  slider: { component: slider, selector: '[data-lay-component="slider"]' },
  upload: { component: upload, selector: '[data-lay-component="upload"]' },
  table: { component: table, selector: '[data-lay-component="table"]' },
  treeTable: {
    component: treeTable,
    selector: '[data-lay-component="treeTable"]',
  },
  tree: { component: tree, selector: '[data-lay-component="tree"]' },
  transfer: {
    component: transfer,
    selector: '[data-lay-component="transfer"]',
  },
  carousel: {
    component: carousel,
    selector: '[data-lay-component="carousel"]',
  },
  rate: { component: rate, selector: '[data-lay-component="rate"]' },
  flow: { component: flow, selector: '[data-lay-component="flow"]' },
  floatbar: {
    component: floatbar,
    selector: '[data-lay-component="floatbar"]',
  },
  popup: { component: popup, selector: '[data-lay-component="popup"]' },
  code: { component: code, selector: '[data-lay-component="code"]' },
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

      if (component === code) {
        $elem.each((_, elem) => component({ elem }));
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
