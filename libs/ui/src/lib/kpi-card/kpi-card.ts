import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface KpiData {
  label: string;
  value: string | number;
  hint?: string;
}

@Component({
  selector: 'ops-kpi-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kpi">
      <div class="kpi-label">{{ data.label }}</div>
      <div class="kpi-value">{{ data.value }}</div>
      @if (data.hint) {
        <div class="kpi-hint">{{ data.hint }}</div>
      }
    </div>
  `,
  styles: `
    .kpi {
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e2e8f0);
      border-radius: 10px;
      padding: 18px 20px;
    }
    .kpi-label {
      font-size: 13px;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .kpi-value {
      font-size: 30px;
      font-weight: 700;
      margin-top: 6px;
      color: var(--text, #0f172a);
    }
    .kpi-hint {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 4px;
    }
  `,
})
export class KpiCard {
  @Input({ required: true }) data!: KpiData;
}
