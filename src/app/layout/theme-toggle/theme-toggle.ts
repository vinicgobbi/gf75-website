import { Component, computed, inject } from '@angular/core';
import { ThemeService } from '@vinicgobbi/ui/theme';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      type="button"
      class="btn btn-ghost btn-sm btn-icon"
      [attr.aria-label]="label()"
      [title]="label()"
      (click)="theme.toggle()"
    >
      <i
        class="bi"
        [class.bi-sun]="isDark()"
        [class.bi-moon-stars]="!isDark()"
        aria-hidden="true"
      ></i>
    </button>
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
  protected readonly isDark = computed(() => this.theme.theme() === 'dark');
  protected readonly label = computed(() =>
    this.isDark()
      ? $localize`:@@theme.toLight:Switch to light theme`
      : $localize`:@@theme.toDark:Switch to dark theme`,
  );
}
