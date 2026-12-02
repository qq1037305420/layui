/**
 * upload
 * Native file input and XMLHttpRequest uploader with daisyUI UI.
 */
import { i18n } from '../core/i18n.js';
import { $ } from 'jquery';
import { Component } from '../core/component.js';
import { layer } from './layer.js';

const uploadStatus = Object.freeze({
  IDLE: 'idle',
  SELECTED: 'selected',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  ERROR: 'error',
  ABORTED: 'aborted',
});

const asFiles = (value) => {
  if (!value) return [];
  if (value instanceof File) return [value];
  return Array.from(value).filter((item) => item instanceof File);
};

export class Upload extends Component {
  static componentName = 'upload';

  static options = {
    elem: '[data-lay-component="upload"]',
    url: '',
    data: {},
    dataType: 'json',
    fieldName: 'file',
    accept: '',
    multiple: false,
    mergeRequest: false,
    autoUpload: true,
    showUploadList: true,
    listType: 'text',
    uploadListTarget: '',
    enableDrag: true,
    maxSize: 0,
    maxCount: 0,
  };

  static uploadStatus = uploadStatus;

  static {
    this.delegateInstanceMethods([
      'upload',
      'abort',
      'preview',
      'getSelectedFiles',
      'appendUploadItem',
      'deleteUploadItem',
      'clearUploadList',
    ]);
  }

  render() {
    const options = this.options;
    const $host = options.$elem;
    this.files = [];
    this.requests = new Set();

    const isFileInput = $host.is('input[type="file"]');
    this.$fileElem = isFileInput
      ? $host
      : $('<input type="file" class="file-input w-full">');

    this.$fileElem.attr({
      name: options.fieldName,
      accept: options.accept || null,
      multiple: options.multiple || null,
    });

    if (!isFileInput) {
      this.$dropzone = $(
        '<div class="card border border-dashed border-base-300">',
      );
      const $body = $('<div class="card-body gap-3 p-4">');
      const $fieldset = $('<fieldset class="fieldset w-full">');
      $('<legend class="fieldset-legend">')
        .text(options.buttonText || i18n.$t('upload.selectFile'))
        .appendTo($fieldset);
      $fieldset.append(this.$fileElem);
      $body.append($fieldset);
      this.$dropzone.append($body);
      $host.empty().attr('data-lay-component', 'upload').append(this.$dropzone);
    } else {
      $host.addClass('file-input');
      this.$dropzone = $host;
      $host.attr('data-lay-component', 'upload');
    }

    this.$uploadListElem = options.showUploadList
      ? $('<div class="mt-3 grid gap-2">')
      : $();

    if (this.$uploadListElem.length) {
      if (options.uploadListTarget) {
        $(options.uploadListTarget).empty().append(this.$uploadListElem);
      } else {
        this.$dropzone.after(this.$uploadListElem);
      }
    }

    this.#bindEvents();
  }

  getSelectedFiles() {
    return this.files.filter((file) =>
      [
        uploadStatus.SELECTED,
        uploadStatus.ERROR,
        uploadStatus.ABORTED,
      ].includes(file.uploadStatus),
    );
  }

  appendUploadItem(files) {
    const incoming = asFiles(files);
    const maxCount = Number(this.options.maxCount) || 0;
    const available =
      maxCount > 0
        ? Math.max(0, maxCount - this.files.length)
        : incoming.length;

    incoming.slice(0, available).forEach((file) => {
      file.uploadStatus = uploadStatus.SELECTED;
      file.uploadProgress = 0;
      file.uploadId = 'file-' + Math.random().toString(36).slice(2);
      this.files.push(file);
      this.#renderFileItem(file);
    });
    return this;
  }

  deleteUploadItem(fileOrId) {
    const index = this.files.findIndex(
      (file) =>
        file === fileOrId ||
        file.uploadId === fileOrId ||
        file.name === fileOrId,
    );
    if (index < 0) return this;

    const [file] = this.files.splice(index, 1);
    file.jqXHR?.abort?.();
    this.$uploadListElem
      ?.find('[data-file-id="' + file.uploadId + '"]')
      .remove();
    this.options.onDelete?.({ file, instance: this, options: this.options });
    return this;
  }

  clearUploadList() {
    this.files.forEach((file) => file.jqXHR?.abort?.());
    this.files = [];
    this.$uploadListElem?.empty();
    return this;
  }

  abort(fileOrId) {
    const files =
      fileOrId === undefined
        ? this.files
        : this.files.filter(
            (file) =>
              file === fileOrId ||
              file.uploadId === fileOrId ||
              file.name === fileOrId,
          );
    files.forEach((file) => file.jqXHR?.abort?.());
    return this;
  }

  preview(fileOrId) {
    const file = this.files.find(
      (item) =>
        item === fileOrId ||
        item.uploadId === fileOrId ||
        item.name === fileOrId,
    );
    if (!file) return;

    const url = URL.createObjectURL(file);
    const image = file.type.startsWith('image/');
    const content = image
      ? $('<img class="max-w-full max-h-[70vh] mx-auto" alt="">').attr(
          'src',
          url,
        )
      : $('<div class="alert">').text(file.name);
    const index = layer.open({
      title: file.name,
      content,
      btn: false,
      shadeClose: true,
      end: () => URL.revokeObjectURL(url),
    });
    return index;
  }

  async upload() {
    const options = this.options;
    const files = this.getSelectedFiles();
    if (!files.length || !options.url) return;

    const valid = await options.beforeUpload?.({
      files,
      instance: this,
      options,
    });
    if (valid === false) return;

    const selected = files.filter(
      (file) => file.uploadStatus !== uploadStatus.UPLOADING,
    );
    if (!selected.length) return;

    const results = { successful: [], failed: [], aborted: [] };
    const tasks = options.mergeRequest
      ? [this.#sendRequest(selected)]
      : selected.map((file) => this.#sendRequest([file]));

    const responses = await Promise.all(tasks);
    responses.forEach((result) => {
      if (result.status === uploadStatus.SUCCESS) {
        results.successful.push(...result.files);
      } else if (result.status === uploadStatus.ABORTED) {
        results.aborted.push(...result.files);
      } else {
        results.failed.push(...result.files);
      }
    });

    options.onComplete?.({
      instance: this,
      options,
      files: selected,
      ...results,
    });
    return results;
  }

  #validate(files) {
    const options = this.options;
    const maxSize = Number(options.maxSize) || 0;
    const maxCount = Number(options.maxCount) || 0;

    if (maxCount && this.files.length > maxCount) {
      this.options.onError?.({ message: i18n.$t('upload.limit') });
      return false;
    }

    const invalid = files.find((file) => maxSize && file.size > maxSize * 1024);
    if (invalid) {
      this.options.onError?.({
        file: invalid,
        message: options.maxSizeMessage || i18n.$t('upload.sizeLimit'),
      });
      return false;
    }
    return true;
  }

  #sendRequest(files) {
    const options = this.options;
    if (!this.#validate(files)) {
      return Promise.resolve({ status: uploadStatus.ERROR, files });
    }

    files.forEach((file) => {
      file.uploadStatus = uploadStatus.UPLOADING;
      this.#updateFileItem(file);
    });

    const formData = new FormData();
    files.forEach((file) =>
      formData.append(options.fieldName, file, file.name),
    );
    Object.entries(options.data || {}).forEach(([key, value]) => {
      const extra = typeof value === 'function' ? value({ files }) : value;
      if (Array.isArray(extra)) {
        extra.forEach((item) => formData.append(key, item));
      } else if (extra !== undefined && extra !== null) {
        formData.append(key, extra);
      }
    });

    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      files.forEach((file) => (file.jqXHR = xhr));
      this.requests.add(xhr);

      xhr.open(options.method || 'POST', options.url, true);
      Object.entries(options.headers || {}).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });

      xhr.upload.addEventListener('progress', (event) => {
        const percent = event.lengthComputable
          ? Math.floor((event.loaded / event.total) * 100)
          : 0;
        files.forEach((file) => {
          file.uploadProgress = percent;
          this.#updateFileItem(file);
        });
        options.onProgress?.({
          instance: this,
          options,
          files,
          percent,
          event,
        });
      });

      xhr.addEventListener('load', () => {
        this.requests.delete(xhr);
        const response = this.#parseResponse(xhr);
        const success = xhr.status >= 200 && xhr.status < 300;
        const status = success ? uploadStatus.SUCCESS : uploadStatus.ERROR;
        files.forEach((file) => {
          file.uploadStatus = status;
          file.uploadProgress = success ? 100 : file.uploadProgress;
          this.#updateFileItem(file);
        });

        if (success) {
          options.onSuccess?.(response, { files, xhr });
        } else {
          options.onError?.(xhr, 'error', { files, response });
        }
        resolve({ status, files, response, xhr });
      });

      xhr.addEventListener('error', () => {
        this.requests.delete(xhr);
        files.forEach((file) => {
          file.uploadStatus = uploadStatus.ERROR;
          this.#updateFileItem(file);
        });
        options.onError?.(xhr, 'error', { files });
        resolve({ status: uploadStatus.ERROR, files, xhr });
      });

      xhr.addEventListener('abort', () => {
        this.requests.delete(xhr);
        files.forEach((file) => {
          file.uploadStatus = uploadStatus.ABORTED;
          this.#updateFileItem(file);
        });
        resolve({ status: uploadStatus.ABORTED, files, xhr });
      });

      xhr.send(formData);
    });
  }

  #parseResponse(xhr) {
    const type = this.options.dataType;
    if (type === 'json') {
      try {
        return JSON.parse(xhr.responseText);
      } catch {
        return xhr.responseText;
      }
    }
    return xhr.responseText;
  }

  #renderFileItem(file) {
    if (!this.$uploadListElem?.length) return;

    const $item = $('<div class="card border border-base-300">').attr(
      'data-file-id',
      file.uploadId,
    );
    const $body = $('<div class="card-body gap-2 p-3">');
    const $row = $('<div class="flex items-center justify-between gap-2">');
    const $name = $('<span class="font-medium break-all">').text(file.name);
    const $actions = $('<div class="flex gap-1 shrink-0">');
    const $preview = $(
      '<button type="button" class="btn btn-ghost btn-xs">',
    ).text('Preview');
    const $remove = $(
      '<button type="button" class="btn btn-ghost btn-xs">',
    ).text('Remove');
    $preview.on('click', () => this.preview(file));
    $remove.on('click', () => this.deleteUploadItem(file));
    $actions.append($preview, $remove);
    $row.append($name, $actions);

    const $progress = $(
      '<progress class="progress progress-primary w-full" max="100">',
    ).val(file.uploadProgress || 0);
    const $status = $('<span class="text-sm opacity-70">');
    $body.append($row, $progress, $status);
    $item.append($body);
    this.$uploadListElem.append($item);
    this.#updateFileItem(file);
  }

  #updateFileItem(file) {
    const $item = this.$uploadListElem?.find(
      '[data-file-id="' + file.uploadId + '"]',
    );
    if (!$item?.length) return;
    $item.find('progress').val(file.uploadProgress || 0);
    const text =
      {
        [uploadStatus.SELECTED]: 'Ready',
        [uploadStatus.UPLOADING]:
          'Uploading ' + (file.uploadProgress || 0) + '%',
        [uploadStatus.SUCCESS]: 'Uploaded',
        [uploadStatus.ERROR]: 'Failed',
        [uploadStatus.ABORTED]: 'Cancelled',
      }[file.uploadStatus] || 'Ready';
    $item.find('span.text-sm').text(text);
  }

  #bindEvents() {
    const options = this.options;
    const namespace = Upload.CONST.EVENT_NAMESPACE;
    this.$fileElem.off(namespace).on('change' + namespace, () => {
      const files = Array.from(this.$fileElem[0].files || []);
      const selected = options.onSelect?.({ files, instance: this, options });
      if (selected === false) return;

      this.appendUploadItem(files);
      this.$fileElem.val('');
      if (options.autoUpload) this.upload();
    });

    if (options.enableDrag && this.$dropzone?.length) {
      this.$dropzone
        .off(namespace)
        .on('dragover' + namespace, (event) => {
          event.preventDefault();
          this.$dropzone.addClass('border-primary');
        })
        .on('dragleave' + namespace + ' drop' + namespace, (event) => {
          event.preventDefault();
          this.$dropzone.removeClass('border-primary');
        })
        .on('drop' + namespace, (event) => {
          const files = event.originalEvent.dataTransfer?.files;
          this.appendUploadItem(files);
          if (options.autoUpload) this.upload();
        });
    }
  }
}

export { Upload as upload };
