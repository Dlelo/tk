import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface KpiData {
  label: string;
  value: string | number;
  hint?: string;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  icon?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

@Component({
  selector: 'ops-kpi-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="kpi-card" [class]="variant">
      <div class="header">
        <div class="label">
          <span class="icon">
            {{ icon }}
          </span>
          <span>
            {{ data.label }}
          </span>
        </div>
      </div>

      <div class="value">
        {{ data.value }}
      </div>

      @if (data.hint || data.trend) {
      <div class="footer">
        @if (data.hint) {
        <span class="hint">
          {{ data.hint }}
        </span>
        } @if (data.trend) {
        <span class="trend" [class]="data.trendType">
          {{ data.trend }}
        </span>
        }
      </div>
      }
    </article>
  `,
  styles: `
    .kpi-card {
      height: 150px;
      display: grid;
      grid-template-rows: 40px 1fr 28px;
      padding: 20px;
      box-sizing: border-box;
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e2e8f0);
      border-radius: 14px;

      transition: transform .2s ease, box-shadow .2s ease;
    }

    .kpi-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(15, 23, 42, .08);
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .label {

      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: .05em;
    }

    .icon {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      background: #f1f5f9;
      font-size: 16px;
    }

    .success .icon {
      background: #dcfce7;
    }

    .warning .icon {
      background: #fef3c7;
    }

    .danger .icon {
      background: #fee2e2;
    }

    .value {
      display: flex;
      align-items: center;
      font-size: 36px;
      line-height: 1;
      font-weight: 800;
      color: var(--text, #0f172a);
    }

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }


    .hint {
      color: #94a3b8;
    }

    .trend {
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 999px;

    }

    .positive {
      color: #15803d;
      background: #dcfce7;

    }

    .negative {
      color: #b91c1c;
      background: #fee2e2;

    }

    .neutral {
      border-left: 4px solid #475569;
    }

    .active {
      border-left: 4px solid #2563eb;
    }

    .success {
      border-left: 4px solid #16a34a;
    }

    .warning {
      border-left: 4px solid #f59e0b;
    }

    .danger {
      border-left: 4px solid #dc2626;
    }

    @media (max-width: 640px) {
      .kpi-card {
        height: 130px;
        padding: 16px;
      }

      .value {
        font-size: 28px;
      }

    }
  `,
})
export class KpiCard {
  @Input({ required: true })
  data!: KpiData;
  protected get icon(): string {
    if (this.data.icon) {
      return this.data.icon;
    }

    switch (this.data.label.toLowerCase()) {
      case 'active shipments':
        return '📦';

      case 'in transit':
        return '🚚';

      case 'delayed':
        return '⚠️';

      case 'on-time rate':
        return '⏱️';

      case 'total weight':
        return '⚖️';

      default:
        return '📊';
    }
  }

  protected get variant(): string {
    if (this.data.variant) {
      return this.data.variant;
    }

    switch (this.data.label.toLowerCase()) {
      case 'active shipments':
        return 'active';

      case 'delayed':
        return 'danger';

      case 'on-time rate':
        return 'success';

      case 'in transit':
        return 'warning';

      default:
        return 'neutral';
    }
  }
}
