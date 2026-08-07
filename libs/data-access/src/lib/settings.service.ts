import { inject, Injectable, signal, DestroyRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DEFAULT_SETTINGS } from './mock-data';
import { UserSettings } from './models';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _settings = signal<UserSettings>({ ...DEFAULT_SETTINGS });
  readonly settings = this._settings.asReadonly();

  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();

  constructor() {
    this.loadSettings();
  }

  private loadSettings(): void {
    this.http
      .get<UserSettings>('/api/settings')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => this._settings.set(settings),
        error: (error) => console.error('Failed to load settings:', error),
      });
  }

  getDefaultSettings(): UserSettings {
    return { ...DEFAULT_SETTINGS };
  }

  setTheme(theme: 'light' | 'dark'): void {
    const current = this._settings();
    this._settings.set({ ...current, theme });
    this.autoSave();
  }

  save(settings: UserSettings): void {
    this._settings.set(settings);
    this.autoSave();
  }

  private autoSave(): void {
    if (this._saving()) return;
    
    this._saving.set(true);
    const current = this._settings();
    
    this.http
      .put('/api/settings', current)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this._saving.set(false),
        error: (error) => {
          console.error('Failed to save settings:', error);
          this._saving.set(false);
        },
      });
  }
}