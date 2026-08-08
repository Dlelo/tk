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

import {
  HttpClient,
} from '@angular/common/http';

import {
  ActivatedRoute,
  Router,
  RouterLink,
} from '@angular/router';

import {
  Customer,
  Shipment,
  ShipmentEvent,
  ShipmentsService,
} from '@ops/data-access';

import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  PageHeader,
  Spinner,
  StatusBadge,
} from '@ops/ui';

import {
  catchError,
  forkJoin,
  of,
  switchMap,
} from 'rxjs';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

@Component({
  selector:
    'ops-shipment-detail-page',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    PageHeader,
    Spinner,
    StatusBadge,
    ConfirmDialogComponent,
  ],

  templateUrl:
    './shipment-detail.page.html',

  styleUrl:
    './shipment-detail.page.scss',

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class ShipmentDetailPage
  implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly http =
    inject(HttpClient);

  private readonly destroyRef =
    inject(DestroyRef);

  protected readonly shipmentsService =
    inject(ShipmentsService);

  /*
   * Page state
   */
  protected readonly shipment =
    signal<Shipment | null>(null);

  protected readonly customer =
    signal<Customer | null>(null);

  protected readonly events =
    signal<ShipmentEvent[]>([]);

  protected readonly loading =
    signal(true);

  protected readonly loadingRelatedData =
    signal(false);

  protected readonly isDeleting =
    signal(false);

  protected readonly error =
    signal<string | null>(null);

  protected readonly relatedDataError =
    signal<string | null>(null);

  /*
   * Confirmation dialog state
   */
  protected readonly showConfirmDialog =
    signal(false);

  protected readonly confirmDialogData =
    signal<ConfirmDialogData | null>(
      null
    );

  /*
   * Navigation state
   */
  private readonly currentIndex =
    signal(-1);

  protected readonly hasPrevious =
    computed(
      () =>
        this.currentIndex() > 0
    );

  protected readonly hasNext =
    computed(() => {
      const index =
        this.currentIndex();

      const total =
        this.shipmentsService
          .shipments()
          .length;

      return (
        index >= 0 &&
        index < total - 1
      );
    });

  ngOnInit(): void {
    this.listenForRouteChanges();
    this.listenForShipmentUpdates();
  }

  private listenForRouteChanges(): void {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe(() => {
        this.loadShipmentDetail();
      });
  }

  private loadShipmentDetail(): void {
    const id =
      this.route.snapshot.paramMap.get(
        'id'
      );

    if (!id) {
      this.error.set(
        'Shipment ID not found.'
      );

      this.loading.set(false);

      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.relatedDataError.set(null);

    this.customer.set(null);
    this.events.set([]);

    this.shipmentsService
      .getShipmentById(id)
      .pipe(
        switchMap((shipment) => {
          this.shipment.set(
            shipment
          );

          this.updateCurrentIndex(
            shipment.id
          );

          this.loadingRelatedData.set(
            true
          );

          return forkJoin({
            customers:
              this.http.get<Customer[]>(
                '/api/customers'
              ),

            events:
              this.http.get<ShipmentEvent[]>(
                `/api/shipments/${shipment.id}/events`
              ),
          }).pipe(
            catchError(() => {
              this.relatedDataError.set(
                'Some additional shipment details could not be loaded.'
              );

              return of({
                customers: [],
                events: [],
              });
            })
          );
        }),

        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe({
        next: ({
          customers,
          events,
        }) => {
          const current =
            this.shipment();

          if (!current) {
            return;
          }

          const foundCustomer =
            customers.find(
              (customer) =>
                customer.id ===
                current.customerId
            ) ?? null;

          this.customer.set(
            foundCustomer
          );

          this.events.set(
            events
          );

          this.loadingRelatedData.set(
            false
          );

          this.loading.set(false);
        },

        error: () => {
          this.loadingRelatedData.set(
            false
          );

          this.loading.set(false);

          this.error.set(
            'Unable to load shipment details. Please try again.'
          );
        },
      });
  }

  private listenForShipmentUpdates(): void {
    this.shipmentsService.updates$
      .pipe(
        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe(
        (updatedShipment) => {
          const current =
            this.shipment();

          if (
            current &&
            updatedShipment.id ===
              current.id
          ) {
            this.shipment.set(
              updatedShipment
            );

            this.updateCurrentIndex(
              updatedShipment.id
            );
          }
        }
      );
  }

  private updateCurrentIndex(
    shipmentId: string
  ): void {
    const shipments =
      this.shipmentsService
        .shipments();

    const index =
      shipments.findIndex(
        (shipment) =>
          shipment.id ===
          shipmentId
      );

    this.currentIndex.set(
      index
    );
  }

  protected goToNeighbour(
    offset: number
  ): void {
    const shipments =
      this.shipmentsService
        .shipments();

    const targetIndex =
      this.currentIndex() +
      offset;

    if (
      targetIndex < 0 ||
      targetIndex >=
        shipments.length
    ) {
      return;
    }

    const neighbour =
      shipments[targetIndex];

    if (!neighbour) {
      return;
    }

    this.router.navigate([
      '/shipments',
      neighbour.id,
    ]);
  }

  /*
   * Open confirmation dialog.
   */
  protected deleteShipment(): void {
    const current =
      this.shipment();

    if (
      !current ||
      this.isDeleting()
    ) {
      return;
    }

    this.confirmDialogData.set({
      title:
        'Delete Shipment',

      message:
        `Are you sure you want to delete shipment <strong>${current.reference}</strong>? This action cannot be undone.`,

      confirmText:
        'Delete',

      cancelText:
        'Cancel',

      danger: true,
    });

    this.showConfirmDialog.set(
      true
    );
  }

  /*
   * User confirmed deletion.
   */
  protected onConfirmDelete(): void {
    const current =
      this.shipment();

    if (
      !current ||
      this.isDeleting()
    ) {
      return;
    }

    this.showConfirmDialog.set(
      false
    );

    this.isDeleting.set(true);
    this.error.set(null);

    this.shipmentsService
      .deleteShipment(
        current.id
      )
      .pipe(
        takeUntilDestroyed(
          this.destroyRef
        )
      )
      .subscribe({
        next: () => {
          this.isDeleting.set(
            false
          );

          this.router.navigate([
            '/shipments',
          ]);
        },

        error: () => {
          this.isDeleting.set(
            false
          );

          this.error.set(
            'Unable to delete the shipment. Please try again.'
          );
        },
      });
  }

  /*
   * User cancelled deletion.
   */
  protected onCancelDelete(): void {
    this.showConfirmDialog.set(
      false
    );

    this.confirmDialogData.set(
      null
    );
  }

  protected retry(): void {
    this.loadShipmentDetail();
  }

  protected trackEvent(
    index: number,
    event: ShipmentEvent
  ): string | number {
    return event.id ?? index;
  }

  protected formatDate(
    iso: string | null | undefined
  ): string {
    if (!iso) {
      return '—';
    }

    const date =
      new Date(iso);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return '—';
    }

    return date.toLocaleString(
      undefined,
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    );
  }

  protected formatWeight(
    kg: number | null | undefined
  ): string {
    if (
      kg === null ||
      kg === undefined
    ) {
      return '—';
    }

    return kg >= 1000
      ? `${(kg / 1000).toFixed(1)} t`
      : `${kg} kg`;
  }
}