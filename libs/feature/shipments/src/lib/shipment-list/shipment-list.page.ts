import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Customer, Shipment, ShipmentsService } from '@ops/data-access';
import { PageHeader, Spinner, StatusBadge } from '@ops/ui';
import { formatWeight, relativeTime } from '@ops/util';
import { STATUS_OPTIONS } from '../../../../../data-access/src/lib/mock-data';

@Component({
  selector: 'ops-shipment-list-page',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeader,
    Spinner,
    StatusBadge,
  ],
  templateUrl: './shipment-list.page.html',
  styleUrl: './shipment-list.page.scss',
})
export class ShipmentListPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  protected readonly shipmentsService = inject(ShipmentsService);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly statusOptions = STATUS_OPTIONS;

  protected statusFilter = '';
  protected sortField: keyof Shipment = 'eta';
  protected sortAsc = true;
  protected page = 1;
  protected readonly pageSize = 25;
  protected compact = false;

  protected shipments: Shipment[] = [];
  protected customers: Customer[] = [];
  protected loading = false;

  protected readonly formatWeight = formatWeight;
  protected readonly relativeTime = relativeTime;

  // Filtered view of the current result set.
  protected readonly filtered = computed(() =>
    this.shipmentsService
      .shipments()
      .filter((s) => !this.statusFilter || s.status === this.statusFilter)
  );

  ngOnInit(): void {
    this.fetch('');
    this.http.get<Customer[]>('/api/customers').subscribe((c) => {
      this.customers = c;
    });
    this.searchControl.valueChanges.subscribe((q) => {
      this.fetch(q);
    });
    window.addEventListener('resize', this.onResize);
  }

  private fetch(q: string): void {
    this.loading = true;
    this.http
      .get<Shipment[]>('/api/shipments', { params: q ? { q } : {} })
      .subscribe((list) => {
        this.shipments = list;
        this.loading = false;
        this.page = 1;
      });
  }

  private onResize = () => {
    this.compact = window.innerWidth < 1100;
  };

  sortedShipments(): Shipment[] {
    const filtered = this.shipments.filter(
      (s) => !this.statusFilter || s.status === this.statusFilter
    );
    const sorted = [...filtered].sort((a, b) => {
      const av = a[this.sortField];
      const bv = b[this.sortField];
      const cmp = String(av).localeCompare(String(bv));
      return this.sortAsc ? cmp : -cmp;
    });
    return sorted.slice((this.page - 1) * this.pageSize, this.page * this.pageSize);
  }

  totalResults(): number {
    return this.shipments.filter(
      (s) => !this.statusFilter || s.status === this.statusFilter
    ).length;
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.totalResults() / this.pageSize));
  }

  customerEmail(shipment: Shipment): string {
    for (const customer of this.customers) {
      if (customer.id === shipment.customerId) {
        return customer.email;
      }
    }
    return '—';
  }

  rowClass(shipment: Shipment): string {
    const eta = new Date(shipment.eta).getTime();
    const overdue =
      eta < Date.now() &&
      shipment.status !== 'delivered' &&
      shipment.status !== 'cancelled';
    return overdue ? 'row-overdue' : '';
  }

  setSort(field: keyof Shipment): void {
    if (this.sortField === field) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortField = field;
      this.sortAsc = true;
    }
  }

  markDelivered(shipment: Shipment, event: Event): void {
    event.stopPropagation();
    this.shipmentsService.markDelivered(shipment);
  }

  editShipment(shipment: Shipment, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/shipments', shipment.id, 'edit']);
  }

  openDetail(shipment: Shipment): void {
    this.router.navigate(['/shipments', shipment.id]);
  }

  prevPage(): void {
    if (this.page > 1) this.page--;
  }

  nextPage(): void {
    if (this.page < this.totalPages()) this.page++;
  }
}
