/**
 * code
 * Native code preview using daisyUI mockup-code/card components.
 * Syntax highlighting can be provided by an external highlighter through
 * options.codeRender; no legacy Layui icon font or code widget CSS is used.
 */
import { lay } from '../core/lay.js';
import { $ } from 'jquery';

const defaults = {
  elem: '',
  code: '',
  title: '',
  about: '',
  lang: 'text',
  langMarker: false,
  header: false,
  ln: true,
  copy: true,
  preview: false,
  wordWrap: true,
  encode: true,
  codeRender: null,
  text: {
    code: 'Code',
    preview: 'Preview',
    copy: 'Copy',
    copied: 'Copied',
  },
};

const readSource = ($elem, options) => {
  if (
    options.code !== undefined &&
    options.code !== null &&
    options.code !== ''
  ) {
    return String(options.code);
  }
  const $textarea = $elem.children('textarea').first();
  if ($textarea.length) return $textarea.val();
  return $elem.text();
};

const parseLineRanges = (ranges = '') => {
  const result = new Set();
  String(ranges)
    .split(',')
    .forEach((part) => {
      const [startText, endText] = part.split('-');
      const start = Number(startText);
      const end = Number(endText || startText);
      if (!Number.isFinite(start) || start < 1) return;
      for (let line = start; line <= Math.max(start, end); line++)
        result.add(line);
    });
  return result;
};

const renderLine = (line, lineNumber, options) => {
  const marker = options.highlightLine || {};
  const highlighted = parseLineRanges(
    marker.hl?.range || marker.focus?.range || '',
  ).has(lineNumber);

  let rendered = line;
  if (typeof options.codeRender === 'function') {
    rendered = options.codeRender(line, {
      ...options,
      lineNumber,
      highlighted,
    });
  }

  const $pre = $('<pre>');
  if (options.ln) $pre.attr('data-prefix', String(lineNumber));
  if (highlighted) $pre.addClass('code-line-highlighted');
  const $code = $('<code>');
  if (typeof options.codeRender === 'function')
    $code.html(rendered == null ? '' : String(rendered));
  else $code.text(rendered == null ? '' : String(rendered));
  $pre.append($code);
  return $pre;
};

export function code(inputOptions = {}) {
  const options = $.extend(true, {}, defaults, inputOptions);
  const $targets = $(options.elem);
  const result = {
    config: options,
    reload(nextOptions = {}) {
      Object.assign(options, nextOptions);
      delete options.elem;
      options.elem = nextOptions.elem || inputOptions.elem;
      return code(options);
    },
    updateOptions(nextOptions = {}) {
      Object.assign(options, nextOptions);
      return options;
    },
  };

  if (!$targets.length) return result;

  $targets.each((_, target) => {
    const $host = $(target);
    const source = String(readSource($host, options) ?? '')
      .replace(/\s+$/, '')
      .replace(/^\n|\n$/, '');

    const lines = source.split(/\r?\n/);
    const $root = $(
      '<section class="card bg-base-100 border border-base-300 lay-code-native">',
    ).attr('data-lay-component', 'code');

    if (options.header || options.title || options.about) {
      const $header = $(
        '<header class="card-body flex-row items-center justify-between py-3">',
      );
      const $heading = $('<div class="font-semibold">').text(
        options.title || options.text.code,
      );
      const $meta = $(
        '<div class="flex items-center gap-2 text-sm opacity-70">',
      );
      if (options.langMarker)
        $meta.append(
          $('<span class="badge badge-outline">').text(options.lang),
        );
      if (options.about) $meta.append($('<span>').text(options.about));
      $header.append($heading, $meta);
      $root.append($header);
    }

    const $codeArea = $('<div class="mockup-code lay-code-block">');
    if (options.wordWrap) $codeArea.addClass('lay-code-wrap');
    if (options.highlightLine?.focus?.range) {
      $codeArea.addClass('code-has-highlight');
    }

    lines.forEach((line, index) => {
      $codeArea.append(renderLine(line, index + 1, options));
    });

    const $toolbar = $(
      '<div class="flex items-center justify-between gap-2 p-3">',
    );
    const $language = $('<span class="text-xs uppercase opacity-60">').text(
      options.lang || 'text',
    );
    $toolbar.append($language);

    if (options.copy) {
      const $copy = $(
        '<button type="button" class="btn btn-ghost btn-xs">',
      ).text(options.text.copy);
      $copy.on('click', async () => {
        try {
          await navigator.clipboard.writeText(source);
          $copy.text(options.text.copied);
          options.onCopy?.({ code: source, elem: $host[0] });
        } catch (error) {
          options.onCopyError?.({ error, code: source, elem: $host[0] });
        }
      });
      $toolbar.append($copy);
    }

    $root.append($toolbar, $codeArea);

    if (options.preview) {
      const $preview = $('<div class="border-t border-base-300 p-4">');
      if (options.preview === true) {
        $preview.html(source);
      } else if (typeof options.preview === 'function') {
        const previewResult = options.preview(source, options);
        if (previewResult?.jquery) $preview.append(previewResult);
        else $preview.html(previewResult);
      }
      $root.append($preview);
    }

    $host.empty().append($root);
    options.done?.({ elem: $host[0], code: source, root: $root });
  });

  options.allDone?.();
  return result;
}
