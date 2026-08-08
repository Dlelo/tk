import {
  computed,
  inject,
  Injectable,
  signal,
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import {
  Observable,
  Subject,
  of,
  tap,
} from 'rxjs';

import {
  Shipment,
  ShipmentStatus,
} from './models';

export interface StatusConfig {
  label: string;
  bg: string;
  fg: string;
}

@Injectable({
  providedIn: 'root',
})
export class ShipmentsService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly _shipments =
    signal<Shipment[]>([]);

  readonly shipments =
    this._shipments.asReadonly();

  readonly totalCount = computed(
    () => this._shipments().length
  );

  readonly delayedCount = computed(
    () =>
      this._shipments().filter(
        (shipment) =>
          shipment.status === 'delayed'
      ).length
  );

  readonly updates$ =
    new Subject<Shipment>();

  private readonly detailCache =
    new Map<string, Shipment>();

  private readonly _loading =
    signal(false);

  readonly loading =
    this._loading.asReadonly();

  private _allShipments: Shipment[] = [];

  loadShipments(): void {
    this._loading.set(true);

    this.http
      .get<Shipment[]>(
        '/api/shipments'
      )
      .subscribe({
        next: (shipments) => {
          this._allShipments =
            shipments;

          this._shipments.set(
            shipments
          );

          this.cacheShipments(
            shipments
          );

          this._loading.set(false);
        },

        error: () => {
          this._loading.set(false);
        },
      });
  }

  getShipments(
    query: {
      q?: string;
      status?: string;
    }
  ): Observable<Shipment[]> {
    const params: Record<
      string,
      string
    > = {};

    const search =
      query.q?.trim();

    if (search) {
      params['q'] = search;
    }

    if (query.status) {
      params['status'] =
        query.status;
    }

    return this.http.get<Shipment[]>(
      '/api/shipments',
      { params }
    );
  }

  searchShipments(
    query: string
  ): void {
    const normalizedQuery =
      query
        .trim()
        .toLowerCase();

    if (!normalizedQuery) {
      this._shipments.set(
        this._allShipments
      );

      return;
    }

    const filtered =
      this._allShipments.filter(
        (shipment) =>
          shipment.reference
            .toLowerCase()
            .includes(
              normalizedQuery
            ) ||

          shipment.origin
            .toLowerCase()
            .includes(
              normalizedQuery
            ) ||

          shipment.destination
            .toLowerCase()
            .includes(
              normalizedQuery
            ) ||

          shipment.customerName
            .toLowerCase()
            .includes(
              normalizedQuery
            )
      );

    this._shipments.set(
      filtered
    );
  }

  getShipmentById(
    id: string
  ): Observable<Shipment> {
    const cached =
      this.detailCache.get(id);

    if (cached) {
      return of(cached);
    }

    return this.http
      .get<Shipment>(
        `/api/shipments/${id}`
      )
      .pipe(
        tap((shipment) => {
          this.detailCache.set(
            shipment.id,
            shipment
          );
        })
      );
  }

  updateShipment(
    id: string,
    payload: Partial<Shipment>
  ): Observable<Shipment> {
    return this.http
      .put<Shipment>(
        `/api/shipments/${id}`,
        payload
      )
      .pipe(
        tap((shipment) => {
          this.updateLocalState(
            shipment
          );
        })
      );
  }

  markDelivered(
    shipment: Shipment
  ): void {
    const updatedShipment: Shipment = {
      ...shipment,
      status: 'delivered',
      lastUpdated:
        new Date().toISOString(),
    };

    this.updateLocalState(
      updatedShipment
    );
  }


deleteShipment(
  id: string
): Observable<void> {
  return this.http
    .delete<void>(
      `/api/shipments/${id}`
    )
    .pipe(
      tap(() => {
        this.removeLocalShipment(id);
      })
    );
}

  statusConfig(
    status: ShipmentStatus
  ): StatusConfig {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending',
          bg: '#fef3c7',
          fg: '#92400e',
        };

      case 'in-transit':
        return {
          label: 'In transit',
          bg: '#dbeafe',
          fg: '#1e40af',
        };

      case 'delivered':
        return {
          label: 'Delivered',
          bg: '#d1fae5',
          fg: '#065f46',
        };

      case 'delayed':
        return {
          label: 'Delayed',
          bg: '#fee2e2',
          fg: '#991b1b',
        };

      case 'cancelled':
        return {
          label: 'Cancelled',
          bg: '#e5e7eb',
          fg: '#374151',
        };

      default:
        return {
          label: 'Unknown',
          bg: '#f1f5f9',
          fg: '#475569',
        };
    }
  }

  private updateLocalState(
    shipment: Shipment
  ): void {
    this.detailCache.set(
      shipment.id,
      shipment
    );
    this._allShipments =
      this._allShipments.map(
        (current) =>
          current.id === shipment.id
            ? shipment
            : current
      );

 
    this._shipments.update(
      (shipments) =>
        shipments.map(
          (current) =>
            current.id === shipment.id
              ? shipment
              : current
        )
    );

    this.updates$.next(
      shipment
    );
  }
  private removeLocalShipment(
    id: string
  ): void {
  
    this.detailCache.delete(id);
    this._allShipments =
      this._allShipments.filter(
        (shipment) =>
          shipment.id !== id
      );
    this._shipments.update(
      (shipments) =>
        shipments.filter(
          (shipment) =>
            shipment.id !== id
        )
    );
  }

  private cacheShipments(
    shipments: Shipment[]
  ): void {
    for (const shipment of shipments) {
      this.detailCache.set(
        shipment.id,
        shipment
      );
    }
  }
}
