import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, SettingsService } from '@ops/data-access';
import { PageHeader } from '@ops/ui';

@Component({
  selector: 'ops-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, PageHeader],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage {
  readonly settingsService = inject(SettingsService);
  readonly authService = inject(AuthService);

  saved = false;

  get model() {
    return this.settingsService.settings();
  }

  onThemeChange(theme: string): void {
    this.settingsService.setTheme(theme === 'dark' ? 'dark' : 'light');
  }

  onSave(): void {
    this.settingsService.save(this.model);
    this.saved = true;
    setTimeout(() => {
      this.saved = false;
    }, 3000);
  }
}