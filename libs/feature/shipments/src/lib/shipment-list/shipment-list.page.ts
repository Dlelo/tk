import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';

import {
  debounceTime,
  distinctUntilChanged,
  fromEvent,
  startWith,
} from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  Customer,
  Shipment,
  ShipmentsService,
} from '@ops/data-access';

import {
  PageHeader,
  Spinner,
  StatusBadge,
} from '@ops/ui';

import {
  formatWeight,
  relativeTime,
} from '@ops/util';

import {
  STATUS_OPTIONS,
} from '../../../../../data-access/src/lib/mock-data';

@Component({
  selector: 'ops-shipment-list-page',

  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [
    CommonModule,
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
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly shipmentsService =
    inject(ShipmentsService);

  protected readonly searchControl =
    new FormControl('', {
      nonNullable: true,
    });

  protected readonly statusOptions =
    STATUS_OPTIONS;

  protected readonly pageSize = 25;

  protected readonly page =
    signal(1);

  protected readonly statusFilter =
    signal('');

  protected readonly sortField =
    signal<keyof Shipment>('eta');

  protected readonly sortAsc =
    signal(true);

  protected readonly compact =
    signal(false);

  protected readonly customers =
    signal<Customer[]>([]);

  protected readonly loading =
    this.shipmentsService.loading;

  protected readonly formatWeight =
    formatWeight;

  protected readonly relativeTime =
    relativeTime;

  protected readonly customerMap =
    computed(() => {
      return new Map(
        this.customers().map(customer => [
          customer.id,
          customer.email,
        ])
      );
    });

  protected readonly filtered =
    computed(() => {
      const shipments =
        this.shipmentsService.shipments();

      const status =
        this.statusFilter();

      if (!status) {
        return shipments;
      }

      return shipments.filter(
        shipment =>
          shipment.status === status
      );
    });

  protected readonly sorted =
    computed(() => {
      const shipments =
        this.filtered();

      const field =
        this.sortField();

      const direction =
        this.sortAsc()
          ? 1
          : -1;

      return [...shipments].sort(
        (a, b) => {
          let first = a[field];
          let second = b[field];

          if (field === 'eta') {
            const dateA = new Date(first as string).getTime();
            const dateB = new Date(second as string).getTime();
            return (dateA - dateB) * direction;
          }

          if (field === 'weightKg') {
            const weightA = first as number || 0;
            const weightB = second as number || 0;
            return (weightA - weightB) * direction;
          }

          if (field === 'customerName') {
            const nameA = (a.customerName || '').toLowerCase();
            const nameB = (b.customerName || '').toLowerCase();
            return nameA.localeCompare(nameB) * direction;
          }

          if (field === 'reference') {
            return String(first ?? '')
              .localeCompare(
                String(second ?? ''),
                undefined,
                {
                  numeric: true,
                  sensitivity: 'base',
                }
              ) * direction;
          }
          return String(first ?? '')
            .localeCompare(
              String(second ?? ''),
              undefined,
              {
                numeric: true,
                sensitivity: 'base',
              }
            ) * direction;
        }
      );
    });

  protected readonly paginated =
    computed(() => {
      const currentPage =
        this.page();

      const start =
        (currentPage - 1) *
        this.pageSize;

      return this.sorted().slice(
        start,
        start + this.pageSize
      );
    });

  protected readonly currentPageCount = computed(() =>
    this.paginated().length
  );

  protected readonly resultCount =
    computed(() =>
      this.filtered().length
    );

  protected readonly totalPages =
    computed(() => {
      const count =
        this.filtered().length;

      return Math.max(
        1,
        Math.ceil(
          count / this.pageSize
        )
      );
    });

  protected readonly urlParams = computed(() => {
    const params: Record<string, string> = {};

    const page = this.page();
    const sort = this.sortField();
    const order = this.sortAsc() ? 'asc' : 'desc';
    const status = this.statusFilter();
    const search = this.searchControl.value;
    
    if (page !== 1) params['page'] = String(page);
    if (sort !== 'eta') params['sort'] = sort;
    if (order !== 'asc') params['order'] = order;
    if (status) params['status'] = status;
    if (search) params['search'] = search;

    return params;
  });

  ngOnInit(): void {
    this.loadStateFromUrl();
    this.loadShipments();
    this.loadCustomers();
    this.setupSearch();
    this.setupResize();
  }

  private loadStateFromUrl(): void {
    const params = this.route.snapshot.queryParams;

    if (params['sort']) {
      this.sortField.set(params['sort'] as keyof Shipment);
    }

    if (params['order']) {
      this.sortAsc.set(params['order'] === 'asc');
    }

    if (params['status']) {
      this.statusFilter.set(params['status']);
    }

    if (params['page']) {
      this.page.set(parseInt(params['page'], 10));
    }

    if (params['search']) {
      this.searchControl.setValue(params['search']);
    }
  }

  private updateUrl(): void {
    const params = this.urlParams();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private loadShipments(): void {
    this.shipmentsService.loadShipments();
  }

  private loadCustomers(): void {
    this.http
      .get<Customer[]>('/api/customers')
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: customers =>
          this.customers.set(customers),

        error: error =>
          console.error(
            'Failed to load customers',
            error
          ),
      });
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe(query => {
        this.page.set(1);
        this.shipmentsService.searchShipments(query);
        this.updateUrl();
      });
  }

  private setupResize(): void {
    fromEvent(window, 'resize')
      .pipe(
        startWith(null),
        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe(() => {
        this.compact.set(
          window.innerWidth < 1100
        );
      });
  }

  protected onStatusChange(
    event: Event
  ): void {
    const value =
      (
        event.target as HTMLSelectElement
      ).value;

    this.statusFilter.set(value);
    this.page.set(1);
    this.updateUrl();
  }

  protected setSort(
    field: keyof Shipment
  ): void {
    if (this.sortField() === field) {
      this.sortAsc.update(
        value => !value
      );
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
    this.page.set(1);
    this.updateUrl();
  }

  protected customerEmail(
    shipment: Shipment
  ): string {
    return (
      this.customerMap()
        .get(shipment.customerId)
      ?? '—'
    );
  }

  protected rowClass(
    shipment: Shipment
  ): string {
    const eta =
      new Date(
        shipment.eta
      ).getTime();

    const overdue =
      eta < Date.now() &&
      shipment.status !== 'delivered' &&
      shipment.status !== 'cancelled';

    return overdue
      ? 'row-overdue'
      : '';
  }

  protected markDelivered(
    shipment: Shipment,
    event: Event
  ): void {
    event.stopPropagation();

    this.shipmentsService
      .markDelivered(shipment);
  }

  protected editShipment(
    shipment: Shipment,
    event: Event
  ): void {
    event.stopPropagation();

    this.router.navigate([
      '/shipments',
      shipment.id,
      'edit',
    ]);
  }

  protected openDetail(
    shipment: Shipment
  ): void {
    this.router.navigate([
      '/shipments',
      shipment.id,
    ]);
  }

  protected prevPage(): void {
    this.page.update(
      currentPage =>
        Math.max(
          1,
          currentPage - 1
        )
    );
    this.updateUrl();
  }

  protected nextPage(): void {
    this.page.update(
      currentPage =>
        Math.min(
          this.totalPages(),
          currentPage + 1
        )
    );
    this.updateUrl();
  }
}