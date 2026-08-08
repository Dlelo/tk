import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Customer,
  Shipment,
  ShipmentEvent,
  ShipmentsService,
} from '@ops/data-access';
import { PageHeader, Spinner, StatusBadge, ConfirmDialogComponent, ConfirmDialogData } from '@ops/ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'ops-shipment-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, 
    RouterLink, 
    PageHeader, 
    Spinner, 
    StatusBadge,
    ConfirmDialogComponent // ✅ Import the dialog
  ],
  templateUrl: './shipment-detail.page.html',
  styleUrl: './shipment-detail.page.scss',
})
export class ShipmentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly shipmentsService = inject(ShipmentsService);

  protected readonly shipment = signal<Shipment | null>(null);
  protected readonly customer = signal<Customer | null>(null);
  protected readonly events = signal<ShipmentEvent[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly isDeleting = signal(false);

  protected readonly showConfirmDialog = signal(false);
  protected readonly confirmDialogData = signal<ConfirmDialogData | null>(null);

  private readonly _currentIndex = signal(-1);
  protected readonly hasPrevious = computed(() => this._currentIndex() > 0);
  protected readonly hasNext = computed(() => {
    const idx = this._currentIndex();
    const total = this.shipmentsService.shipments().length;
    return idx >= 0 && idx < total - 1;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadShipmentDetail();
      });

    this.listenForUpdates();
  }

  private loadShipmentDetail(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Shipment ID not found');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.shipmentsService
      .getShipmentById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (shipment) => {
          this.shipment.set(shipment);
          this.updateCurrentIndex(shipment.id);

          forkJoin({
            customers: this.http.get<Customer[]>('/api/customers'),
            events: this.http.get<ShipmentEvent[]>(
              `/api/shipments/${shipment.id}/events`
            ),
          })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: ({ customers, events }) => {
                const foundCustomer = customers.find(
                  (c) => c.id === shipment.customerId
                );
                this.customer.set(foundCustomer || null);
                this.events.set(events);
                this.loading.set(false);
              },
              error: (err) => {
                console.error('Failed to load customer/events:', err);
                this.error.set('Failed to load additional details');
                this.loading.set(false);
              },
            });
        },
        error: (err) => {
          console.error('Failed to load shipment:', err);
          this.error.set('Failed to load shipment details');
          this.loading.set(false);
        },
      });
  }

  private listenForUpdates(): void {
    this.shipmentsService.updates$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        const current = this.shipment();
        if (current && updated.id === current.id) {
          this.shipment.set(updated);
        }
      });
  }

  private updateCurrentIndex(shipmentId: string): void {
    const all = this.shipmentsService.shipments();
    const idx = all.findIndex((s) => s.id === shipmentId);
    this._currentIndex.set(idx);
  }

  goToNeighbour(offset: number): void {
    const all = this.shipmentsService.shipments();
    const targetIdx = this._currentIndex() + offset;

    if (targetIdx < 0 || targetIdx >= all.length) {
      return;
    }

    const neighbour = all[targetIdx];
    if (neighbour) {
      this.router.navigate(['/shipments', neighbour.id]);
    }
  }

  deleteShipment(): void {
    const current = this.shipment();
    if (!current) return;

    this.confirmDialogData.set({
      title: 'Delete Shipment',
      message: `Are you sure you want to delete shipment <strong>${current.reference}</strong>? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      danger: true
    });
    this.showConfirmDialog.set(true);
  }
  onConfirmDelete(): void {
    this.showConfirmDialog.set(false);
    const current = this.shipment();
    if (current) {
      this.isDeleting.set(true);
      this.shipmentsService.deleteShipment(current.id);
    }
  }
  onCancelDelete(): void {
    this.showConfirmDialog.set(false);
  }

  retry(): void {
    this.loadShipmentDetail();
  }

  formatDate(iso: string | undefined | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatWeight(kg: number | undefined | null): string {
    if (kg === undefined || kg === null) return '—';
    return kg >= 1000 ? (kg / 1000).toFixed(1) + ' t' : kg + ' kg';
  }
}