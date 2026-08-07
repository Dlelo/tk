import { ChangeDetectionStrategy, Component, effect, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { map, Observable } from 'rxjs';
import { Shipment, ShipmentsService, STATUS_OPTIONS } from '@ops/data-access';
import { PageHeader, Spinner } from '@ops/ui';

@Component({
  selector: 'ops-shipment-edit-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, PageHeader, Spinner],
  templateUrl: './shipment-edit.page.html',
  styleUrl: './shipment-edit.page.scss',
})
export class ShipmentEditPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shipmentsService = inject(ShipmentsService);

  protected readonly statusOptions = STATUS_OPTIONS;
  protected shipmentId = '';
  protected loading = true;
  protected saved = false;

  protected readonly form = this.fb.group({
    reference: [{ value: '', disabled: true }],
    origin: ['', Validators.required],
    destination: [''],
    status: ['pending'],
    priority: ['standard'],
    eta: [''],
    weightKg: [0],
    customerName: ['', { asyncValidators: [this.customerExistsValidator()] }],
    assignedDriver: [''],
    notes: [''],
  });

  constructor() {
    effect(() => {
      const fromStore = this.shipmentsService
        .shipments()
        .find((s) => s.id === this.shipmentId);
      if (fromStore) {
        this.applyShipment(fromStore);
      }
    });
  }

  ngOnInit(): void {
    this.shipmentId = this.route.snapshot.paramMap.get('id') as string;
    this.shipmentsService.getShipmentById(this.shipmentId).subscribe((shipment) => {
      this.applyShipment(shipment);
      this.loading = false;
    });
  }

  private applyShipment(shipment: Shipment): void {
    const patch = {
      reference: shipment.reference,
      origin: shipment.origin,
      destination: shipment.destination,
      status: shipment.status,
      priority: shipment.priority,
      eta: shipment.eta,
      weightKg: shipment.weightKg,
      customerName: shipment.customerName,
      driver: shipment.assignedDriver,
      notes: shipment.notes,
    };
    this.form.patchValue(patch);
  }

  private customerExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      return this.http
        .get<{ exists: boolean }>('/api/customers/check', {
          params: { name: control.value ?? '' },
        })
        .pipe(map((res) => (res.exists ? { customerExists: true } : null)));
    };
  }

  onSave(): void {
    this.saved = true;
    const payload = this.form.value as Partial<Shipment>;
    this.shipmentsService.updateShipment(this.shipmentId, payload).subscribe({
      next: () => { },
      error: () => { },
    });
    setTimeout(() => {
      this.router.navigate(['/shipments', this.shipmentId]);
    }, 800);
  }
}
