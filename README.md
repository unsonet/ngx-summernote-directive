
# @unsonet/ngx-summernote-directive

Angular directive wrapper for Summernote WYSIWYG editor with zero Angular dependencies in the core logic.

## Features

- ✅ **Complete Summernote integration** - Full WYSIWYG editor functionality
- ✅ **Clean architecture** - Core logic separated from Angular
- ✅ **Zero Angular in core** - Core can be used in any JavaScript/TypeScript project
- ✅ **Full backward compatibility** - Existing code continues to work without changes
- ✅ **TypeScript support** - Full type definitions included
- ✅ **Standalone ready** - Can be used with Angular standalone components

## Installation

```bash
npm install @unsonet/ngx-summernote-directive
```

### Peer Dependencies

- Angular 19+
- jQuery
- Summernote
- Bootstrap (for Summernote styling)

## Architecture

The library follows a clean separation pattern:

```
@unsonet/ngx-summernote-directive/
├── core/                           # Pure TypeScript core (no Angular)
│   └── src/
│       └── summernote-core.ts      # Core Summernote logic
└── lib/                            # Angular wrapper
    └── ngx-summernote/
        └── summernote.directive.ts # Angular directive
```

## Usage

### Basic Usage in Angular Template

```html
<textarea 
  summernote 
  [navigation]="toolbarConfig"
  placeholder="Write something..."
  height="200">
</textarea>
```

### With Custom Toolbar

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-editor',
  template: `
    <textarea 
      summernote 
      [navigation]="customToolbar"
      height="300">
    </textarea>
  `
})
export class EditorComponent {
  customToolbar = [
    ['style', ['bold', 'italic', 'underline']],
    ['color', ['forecolor']],
    ['para', ['paragraph', 'ul', 'ol']],
    ['table', ['table']],
    ['insert', ['link']],
    ['cleaner', ['cleaner']]
  ];
}
```

### Using Core Directly (Without Angular)

```typescript
import { SummernoteCore } from '@unsonet/ngx-summernote-directive/core';

// Initialize Summernote on any textarea
const textarea = document.querySelector('textarea');
const summernote = new SummernoteCore({ nativeElement: textarea });
summernote.initSummernote(textarea, customToolbar);

// Later, destroy the instance
summernote.destroy();
```

### Input Properties

| Input | Type | Description | Default |
|-------|------|-------------|---------|
| `navigation` | `any[]` | Summernote toolbar configuration | Default toolbar array |
| `height` | `number` | Editor height (via `height` attribute) | 50px |

### Features Preserved from Original Directive

- ✅ Full Summernote API compatibility
- ✅ Custom toolbar configuration
- ✅ Navigation filtering based on parent elements (`#tab-questions`, `#tab-categories`)
- ✅ Auto-resizing and focus styles
- ✅ Form validation integration (`.has-error`, `.is-invalid` classes)
- ✅ Paste event handling with file filtering
- ✅ Placeholder support
- ✅ Modal customization for link insertion
- ✅ Image upload disabled by default
- ✅ Cleaner plugin support

## API Reference

### SummernoteCore (Core Class)

```typescript
class SummernoteCore {
  constructor(config?: { nativeElement?: HTMLElement });
  
  // Initialize Summernote on an element
  initSummernote(textarea: HTMLElement, navigation?: any): void;
  
  // Destroy Summernote instance
  destroy(): void;
}
```

### SummernoteDirective (Angular Directive)

```typescript
@Directive({ selector: '[summernote]' })
class SummernoteDirective {
  @Input('navigation') navigation: any;
}
```

## Migration from Original Directive

If you were using the original `SummernoteDirective` from your codebase, **no changes are required**:

```typescript
// Old code - still works ✅
@Directive({
  selector: '[summernote]'
})
export class OldDirective {
  @Input('navigation') navigation;
  constructor(private el: ElementRef) {
    this.initSummernote(this.el.nativeElement, this.navigation);
  }
  initSummernote(textarea, navigation) { /* ... */ }
}
```

```typescript
// New code - identical usage ✅
import { SummernoteDirective } from '@unsonet/ngx-summernote-directive';

@Component({
  template: `<textarea summernote [navigation]="toolbar"></textarea>`
})
```

## Advanced Configuration

### Conditional Toolbar Based on Parent

The directive automatically detects parent containers:

```html
<!-- Full toolbar -->
<textarea summernote></textarea>

<!-- Without 'para' and 'table' if inside #tab-questions or #tab-categories -->
<div id="tab-questions">
  <textarea summernote></textarea>
</div>
```

### Error State Integration

The editor automatically applies error styling when inside elements with `.has-error` or `.is-invalid` classes:

```html
<div class="form-group has-error">
  <textarea summernote></textarea>
</div>
```

## License

MIT