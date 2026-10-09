import { Component, Injectable, inject, signal } from '@angular/core';

/** Message de confirmation affiché quelques secondes en bas de l'écran. */
@Injectable({ providedIn: 'root' })
export class Toast {
  readonly message = signal<{ text: string; ok: boolean } | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  success(text: string): void {
    this.show(text, true);
  }

  error(text: string): void {
    this.show(text, false);
  }

  private show(text: string, ok: boolean): void {
    clearTimeout(this.timer);
    this.message.set({ text, ok });
    this.timer = setTimeout(() => this.message.set(null), ok ? 3000 : 6000);
  }
}

@Component({
  selector: 'app-toast',
  template: `
    @if (toast.message(); as m) {
      <div role="status" class="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-xl"
           [class]="m.ok ? 'bg-leaf' : 'bg-flag-red'">
        {{ m.ok ? '✔' : '⚠' }} {{ m.text }}
      </div>
    }
  `,
})
export class ToastOutlet {
  protected readonly toast = inject(Toast);
}
