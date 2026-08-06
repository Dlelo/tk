import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, Subject, tap } from 'rxjs';
import { Shipment, ShipmentStatus } from './models';

export interface StatusConfig {
  label: string;
  bg: string;
  fg: string;
}

@Injectable({ providedIn: 'root' })
export class ShipmentsService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _shipments = signal<Shipment[]>([]);
  readonly shipments = this._shipments.asReadonly();
  readonly totalCount = computed(() => this._shipments().length);
  readonly delayedCount = computed(
    () => this._shipments().filter((s) => s.status === 'delayed').length
  );

  /** Emits whenever a shipment is changed locally. */
  readonly updates$ = new Subject<Shipment>();

  private readonly detailCache = new Map<string, Shipment>();
  loading = false;

  loadShipments(): void {
    this.loading = true;
    this.http.get<Shipment[]>('/api/shipments').subscribe((list) => {
      this._shipments.set(list);
      this.loading = false;
    });
  }

  getShipments(query: { q?: string; status?: string }): Observable<Shipment[]> {
    const params: Record<string, string> = {};
    if (query.q) params['q'] = query.q;
    if (query.status) params['status'] = query.status;
    return this.http.get<Shipment[]>('/api/shipments', { params });
  }

  getShipmentById(id: string): Observable<Shipment> {
    const cached = this.detailCache.get(id);
    if (cached) {
      return new Observable<Shipment>((sub) => {
        sub.next(cached);
        sub.complete();
      });
    }
    return this.http
      .get<Shipment>(`/api/shipments/${id}`)
      .pipe(tap((s) => this.detailCache.set(id, s)));
  }

  updateShipment(id: string, payload: Partial<Shipment>): Observable<Shipment> {
    return this.http.put<Shipment>(`/api/shipments/${id}`, payload);
  }

  markDelivered(shipment: Shipment): void {
    shipment.status = 'delivered';
    shipment.lastUpdated = new Date().toISOString();
    this._shipments.set(this._shipments());
    this.updates$.next(shipment);
  }

  deleteShipment(id: string): void {
    if (!window.confirm('Delete this shipment? This cannot be undone.')) {
      return;
    }
    this.http.delete(`/api/shipments/${id}`).subscribe(() => {
      this._shipments.set(this._shipments().filter((s) => s.id !== id));
      this.router.navigate(['/shipments']);
    });
  }

  statusConfig(status: ShipmentStatus): StatusConfig {
    switch (status) {
      case 'pending':
        return { label: 'Pending', bg: '#fef3c7', fg: '#92400e' };
      case 'in-transit':
        return { label: 'In transit', bg: '#dbeafe', fg: '#1e40af' };
      case 'delivered':
        return { label: 'Delivered', bg: '#d1fae5', fg: '#065f46' };
      case 'delayed':
        return { label: 'Delayed', bg: '#fee2e2', fg: '#991b1b' };
      case 'cancelled':
        return { label: 'Cancelled', bg: '#e5e7eb', fg: '#374151' };
    }
  }
}
