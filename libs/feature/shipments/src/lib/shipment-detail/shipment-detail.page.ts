import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Customer,
  Shipment,
  ShipmentEvent,
  ShipmentsService,
} from '@ops/data-access';
import { PageHeader, Spinner, StatusBadge } from '@ops/ui';

@Component({
  selector: 'ops-shipment-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, PageHeader, Spinner, StatusBadge],
  templateUrl: './shipment-detail.page.html',
  styleUrl: './shipment-detail.page.scss',
})
export class ShipmentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  protected readonly shipmentsService = inject(ShipmentsService);

  protected shipment: Shipment | null = null;
  protected customer: Customer | null = null;
  protected events: ShipmentEvent[] = [];
  protected loading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') as string;
    this.shipmentsService.getShipmentById(id).subscribe({
      next: (shipment) => {
        this.shipment = shipment;
        this.loading = false;
        this.http.get<Customer[]>('/api/customers').subscribe((customers) => {
          this.customer =
            customers.find((c) => c.id === shipment.customerId) ?? null;
          this.http
            .get<ShipmentEvent[]>(`/api/shipments/${shipment.id}/events`)
            .subscribe((events) => {
              this.events = events;
            });
        });
      },
      error: () => {},
    });

    this.shipmentsService.updates$.subscribe((updated) => {
      if (updated.id === this.shipment?.id) {
        this.shipment = updated;
      }
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatWeight(kg: number): string {
    return kg >= 1000 ? (kg / 1000).toFixed(1) + ' t' : kg + ' kg';
  }

  goToNeighbour(offset: number): void {
    const all = this.shipmentsService.shipments();
    const idx = all.findIndex((s) => s.id === this.shipment?.id);
    if (idx === -1) return;
    const neighbour = all[idx + offset];
    if (neighbour) {
      this.router.navigate(['/shipments', neighbour.id]);
    }
  }

  deleteShipment(): void {
    if (this.shipment) {
      this.shipmentsService.deleteShipment(this.shipment.id);
    }
  }
}
