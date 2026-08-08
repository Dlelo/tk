import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AbstractControl,
  AsyncValidatorFn,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  switchMap,
} from 'rxjs';

import {
  Shipment,
  ShipmentPriority,
  ShipmentsService,
  ShipmentStatus,
  STATUS_OPTIONS,
} from '@ops/data-access';
import { PageHeader, Spinner } from '@ops/ui';

@Component({
  selector: 'ops-shipment-edit-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeader,
    Spinner,
  ],
  templateUrl: './shipment-edit.page.html',
  styleUrl: './shipment-edit.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShipmentEditPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shipmentsService = inject(ShipmentsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly statusOptions = STATUS_OPTIONS;

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly saved = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly shipmentId =
    this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly form = this.fb.group({
    reference: this.fb.control({ value: '', disabled: true }),

    origin: this.fb.control('', {
      validators: [Validators.required],
    }),

    destination: this.fb.control(''),

   status: this.fb.control<ShipmentStatus>('pending'),
priority: this.fb.control<ShipmentPriority>('standard'),

    eta: this.fb.control(''),

    weightKg: this.fb.control(0, {
      validators: [
        Validators.required,
        Validators.min(0),
      ],
    }),

    customerName: this.fb.control('', {
      asyncValidators: [
        this.customerExistsValidator(),
      ],
      updateOn: 'blur',
    }),

    assignedDriver: this.fb.control(''),

    notes: this.fb.control(''),
  });

  ngOnInit(): void {
    if (!this.shipmentId) {
      this.loading.set(false);
      this.errorMessage.set('Shipment ID is missing.');
      return;
    }

    this.loadShipment();
  }

  private loadShipment(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.shipmentsService
      .getShipmentById(this.shipmentId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (shipment) => {
          this.populateForm(shipment);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set(
            'Unable to load this shipment. Please try again.'
          );
        },
      });
  }

  private populateForm(shipment: Shipment): void {
    this.form.patchValue(
      {
        reference: shipment.reference,
        origin: shipment.origin,
        destination: shipment.destination,
        status: shipment.status,
        priority: shipment.priority,
        eta: shipment.eta,
        weightKg: shipment.weightKg,
        customerName: shipment.customerName,
        assignedDriver: shipment.assignedDriver,
        notes: shipment.notes,
      },
      {
        emitEvent: false,
      }
    );

    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  protected onSave(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saved.set(false);
    this.errorMessage.set(null);

    const payload = this.buildPayload();

    this.shipmentsService
      .updateShipment(this.shipmentId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saved.set(true);
          this.form.markAsPristine();

          this.router.navigate([
            '/shipments',
            this.shipmentId,
          ]);
        },

        error: () => {
          this.saving.set(false);
          this.errorMessage.set(
            'Unable to save the shipment. Please check your changes and try again.'
          );
        },
      });
  }

  protected onCancel(): void {
    this.router.navigate([
      '/shipments',
      this.shipmentId,
    ]);
  }

  private buildPayload(): Partial<Shipment> {
    const value = this.form.getRawValue();

    return {
      origin: value.origin.trim(),
      destination: value.destination.trim(),
      status: value.status,
      priority: value.priority,
      eta: value.eta,
      weightKg: value.weightKg,
      customerName: value.customerName.trim(),
      assignedDriver: value.assignedDriver.trim(),
      notes: value.notes.trim(),
    };
  }

  private customerExistsValidator(): AsyncValidatorFn {
    return (
      control: AbstractControl
    ): Observable<ValidationErrors | null> => {
      const customerName = String(control.value ?? '').trim();

      if (!customerName) {
        return of(null);
      }

      return of(customerName).pipe(
        debounceTime(300),
        distinctUntilChanged(),

        switchMap((name) =>
          this.http.get<{ exists: boolean }>(
            '/api/customers/check',
            {
              params: { name },
            }
          )
        ),

        map((response) =>
          response.exists
            ? null
            : { unknownCustomer: true }
        ),

        catchError(() =>
          of({
            unknownCustomer: true,
          })
        )
      );
    };
  }
}