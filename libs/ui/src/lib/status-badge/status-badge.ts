import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { ShipmentsService, ShipmentStatus } from '@ops/data-access';

@Component({
  selector: 'ops-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="badge"
      [style.background-color]="config.bg"
      [style.color]="config.fg"
      >{{ config.label }}</span
    >
  `,
  styles: `
    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
  `,
})
export class StatusBadge {
  @Input() status: ShipmentStatus = 'pending';

  private readonly shipmentsService = inject(ShipmentsService);

  get config() {
    return this.shipmentsService.statusConfig(this.status);
  }
}
