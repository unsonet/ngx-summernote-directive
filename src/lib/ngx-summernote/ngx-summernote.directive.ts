import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { SummernoteCore } from '@unsonet/ngx-summernote-directive/core';

@Directive({
  selector: '[summernote]',
  standalone: false,
})
export class SummernoteDirective implements OnInit, AfterViewInit, OnDestroy {
  @Input('navigation') navigation: any;
  private core: SummernoteCore;

  constructor(private elementRef: ElementRef) {
    // Создаём Core с элементом (для возможности destroy)
    this.core = new SummernoteCore({ nativeElement: this.elementRef.nativeElement });
    // Инициализация в конструкторе (как в оригинале)
    this.core.initSummernote(this.elementRef.nativeElement, this.navigation || null);
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Повторная инициализация после полной загрузки (как в оригинале)
    this.core.initSummernote(this.elementRef.nativeElement, this.navigation || null);
  }

  ngOnDestroy(): void {
    // Очистка ресурсов
    this.core.destroy();
  }
}