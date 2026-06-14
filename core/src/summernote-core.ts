import jq from '@unsonet/jquery-importer';
var $: JQueryStatic = (jq as any).default || (globalThis as any).$;
//declare var $:any;
declare global {
  interface JQuery<TElement = HTMLElement> {
    summernote(options: any): JQuery;
  }
}

// import "summernote/dist/summernote-bs5.min.js";
// import "summernote-cleaner/summernote-cleaner.js";

export interface SummernoteConfig {
  nativeElement?: HTMLElement;
}

export class SummernoteCore {
  private element: HTMLElement | null = null;

  constructor(config?: SummernoteConfig) {
    // Поддержка старого API: new SummernoteCore({ nativeElement: textarea })
    if (config?.nativeElement) {
      this.element = config.nativeElement;
    }
  }

  public initSummernote(textarea: HTMLElement, navigation?: any): void {
    // Если мы на сервере — просто не инициализируем Summernote
    if (typeof window === 'undefined') {
      console.log('[Summernote] Skipped init on SSR');
      return;
    }

    // Подключаем Summernote динамически только в браузере
    // Это избавляет от canvas / jsdom ошибок на сервере
    import("summernote/dist/summernote-bs5.min.js").then(() => {
      import("summernote-cleaner/summernote-cleaner.js").then(() => {
        this.initBrowserSummernote(textarea, navigation);
      });
    });
  }

  /**
   * Основной метод инициализации (полная копия исходной логики)
   */
  private initBrowserSummernote(textarea: HTMLElement, navigation?: any): void {
    // Вспомогательные функции (сохранены как локальные для правильного контекста this)
    function textAreaHandler(textarea: HTMLElement, value: string) {
      const div = document.createElement('DIV');
      div.innerHTML = value;
      if (!div.textContent?.trim()) {
        (textarea as HTMLTextAreaElement).value = '';
        textarea.innerText = '';
      } else {
        (textarea as HTMLTextAreaElement).value = value;
        textarea.innerText = value;
      }
      textarea.dispatchEvent(new Event('change'));
      textarea.dispatchEvent(new Event('input'));
      textarea.dispatchEvent(new Event('blur'));
    }

    function setBaseFocusStyles(el: JQuery<HTMLElement>) {
      el.css({
        'border-color': 'rgb(102, 175, 233)',
        'box-shadow': 'inset 0px 0px 0px 0px rgba(0, 0, 0, 0.075), 0px 0px 6px 0px rgba(102, 175, 233, 0.537)',
        'transition': 'border-color ease-in-out .15s, box-shadow ease-in-out .15s'
      });
    }

    function setErrorFocusStyles(el: JQuery<HTMLElement>) {
      el.css({
        'border-color': '#a94442',
        'box-shadow': 'inset 0 0px 0px rgba(169,68,66,0.75), 0 0 6px rgba(169,68,66,0.75)',
        'transition': 'border-color ease-in-out .15s, box-shadow ease-in-out .15s'
      });
    }

    // Основная логика инициализации
    const nav = navigation || [
      ['style', ['bold', 'italic', 'underline']],
      ['color', ['forecolor']],
      ['para', ['paragraph']],
      ['para', ['ul', 'ol']],
      ['table', ['table']],
      ['insert', ['link']],
      ['cleaner', ['cleaner']]
    ];

    $(textarea).summernote('destroy');
    $(textarea).summernote({
      height: +(textarea as any).getAttribute('height') || 50,
      callbacks: {
        onKeyup: function (e: JQuery.Event | any) {
          textarea.dispatchEvent(new Event('input'));
          if (e.target?.closest('.form-group.has-error') || textarea.classList.contains('is-invalid')) {
            setErrorFocusStyles($(e.target?.closest('.note-editor')));
          }
        },
        onChange: function (this: HTMLElement, e: string) {
          textAreaHandler(this, e);
        },
        onBlur: function (this: HTMLElement, e: JQuery.Event | any) {
          textAreaHandler(this, (e.target as HTMLElement).innerHTML);
        },
        onFocus: function (e: JQuery.Event | any) {
          setBaseFocusStyles($(e.target?.closest('.note-editor')));
        },
        onPaste: async function (e: JQuery.Event | any) {
          e.preventDefault();
          e.stopImmediatePropagation();
          e.stopPropagation();
          const items = (e.originalEvent as ClipboardEvent).clipboardData?.items;
          const newDataTransfer = new DataTransfer();
          let pasteContent = '';

          if (items) {
            for (let i = 0; i < items.length; i++) {
              const item = items[i] as any;
              if (item.kind !== 'file') {
                if (item.kind === 'string') {
                  await new Promise<void>((resolve) => {
                    item.getAsString((s:any) => {
                      newDataTransfer.setData(item.type, s);
                      pasteContent += s;
                      resolve();
                    });
                  });
                } else {
                  newDataTransfer.items.add(item);
                }
              }
            }
          }

          try {
            e.preventDefault();
            const origEvent = e.originalEvent as ClipboardEvent;
            if (origEvent.clipboardData) {
              origEvent.clipboardData.clearData();
              // @ts-ignore (перезапись readonly свойства для совместимости)
              origEvent.clipboardData = newDataTransfer;
            }
          } catch (error) {
            // игнорируем ошибки
          }
        },
        onInit: function (this: HTMLElement, e: any) {
          const textareaElement = this as any; // контекст — textarea

          // Локальные функции для onInit
          function changeButtonSize() {
            const toolbar = e.toolbar ? e.toolbar[0] : undefined;
            if (toolbar) {
              const buttons = toolbar.querySelectorAll('.note-btn');
              buttons.forEach((button: HTMLElement) => {
                button.classList.remove('btn-sm');
                button.classList.add('btn-xs');
              });
            }
          }

          function changeModalContent() {
            const editor = e.editor ? e.editor[0] : undefined;
            if (editor) {
              const modals = editor.querySelectorAll('.note-modal');
              const modalsLabelConfigs: Record<string, any> = {
                'Insert Link': {
                  insert: 'Add Link',
                  textToDisplay: 'Link Text',
                  url: 'Link URL',
                  flexDirection: 'row'
                }
              };
              modals.forEach((modal: HTMLElement) => {
                const label = modal.getAttribute('aria-label');
                const labelConfig = modalsLabelConfigs[label || ''] || {};
                if (labelConfig.insert) {
                  const titleEl = modal.querySelector('.modal-header .modal-title');
                  if (titleEl) titleEl.textContent = labelConfig.insert;
                }
                if (labelConfig.textToDisplay) {
                  const labelEl = modal.querySelector('.modal-body .note-form-group:nth-child(1) .note-form-label');
                  if (labelEl) labelEl.textContent = labelConfig.textToDisplay;
                }
                if (labelConfig.url) {
                  const labelEl = modal.querySelector('.modal-body .note-form-group:nth-child(2) .note-form-label');
                  if (labelEl) labelEl.textContent = labelConfig.url;
                }
                const button = modal.querySelector('.modal-footer .note-btn');
                if (button) {
                  button.classList.remove('btn-primary', 'note-btn-primary');
                  button.classList.add('btn-success', 'note-btn-success', 'btn-sm');
                  if (labelConfig.insert) {
                    (button as HTMLButtonElement).value = (button as HTMLButtonElement).textContent = labelConfig.insert;
                  }
                  const cancelButton = document.createElement('button');
                  cancelButton.textContent = 'Cancel';
                  cancelButton.dataset['dismiss'] = 'modal';
                  cancelButton.className = 'btn btn-sm btn-dark note-btn-dark';
                  button.parentNode?.insertBefore(cancelButton, button);
                }
              });
            }
          }

          function focusHandler() {
            if (e.editor[0]?.closest('.form-group') && textareaElement.classList.contains('form-control')) {
              if (e.editor[0]?.closest('.has-error') || textareaElement.classList.contains('is-invalid')) {
                setErrorFocusStyles(e.editor);
              } else {
                setBaseFocusStyles(e.editor);
              }
            }
          }

          function focusoutHandler() {
            e.editor.removeAttr('style');
          }

          // Тело onInit
          changeButtonSize();
          changeModalContent();

          e.editor.attr('tabindex', '0');
          e.editingArea.attr('tabindex', '0');
          e.editingArea.find(".note-editable").attr('tabindex', '0');
          e.editingArea.css('cursor', 'auto');

          e.editingArea.on('click', function (e: JQuery.Event) {
            e.stopPropagation();
            return false;
          });

          e.editor.on('focus', focusHandler);
          e.editor.on('focusout', focusoutHandler);
          e.editingArea.on('focus', focusHandler);
          e.editingArea.on('focusout', focusoutHandler);
          e.editingArea.find(".note-editable").on('focus', focusHandler);
          e.editingArea.find(".note-editable").on('focusout', focusoutHandler);

          if (textareaElement.value) {
            e.editingArea.find(".note-editable").html(textareaElement.value);
          } else {
            e.editingArea.remove(".note-editable");
          }

          if (textareaElement.placeholder) {
            e.editingArea.find(".note-placeholder").html(textareaElement.placeholder);
          } else {
            e.editingArea.remove(".note-placeholder");
          }

          textAreaHandler(textareaElement, e.editingArea.find(".note-editable").html());

          // Удаление секции "Select from files"
          const selectFromFilesContainer = e.editor[0]?.lastChild?.parentElement?.querySelector('.note-group-select-from-files');
          if (selectFromFilesContainer) selectFromFilesContainer.remove();
        },
        onImageUpload: function () {
          // отключаем вставку изображений
        }
      },
      toolbar: textarea.classList.contains('toolbar')
        ? (textarea.closest('#tab-questions') || textarea.closest('#tab-categories')
          ? nav.filter((item: any) => !['para', 'table'].includes(item[0]))
          : nav)
        : '',
      cleaner: {
        action: 'paste',
        newline: '<br>',
        icon: '<i class="note-icon-code"></i>',
        keepHtml: false,
        keepOnlyTags: ['<p>', '<br>', '<ul>', '<li>', '<b>', '<strong>', '<i>', '<a>'],
        keepClasses: false,
        badTags: ['style', 'script', 'applet', 'embed', 'noframes', 'noscript', 'html'],
        badAttributes: ['style', 'start'],
        limitChars: false,
        limitStop: false
      },
      placeholder: true
    });
  }

  /**
   * Уничтожение экземпляра summernote
   */
  public destroy(): void {
    if (this.element) {
      $(this.element).summernote('destroy');
    }
  }
}