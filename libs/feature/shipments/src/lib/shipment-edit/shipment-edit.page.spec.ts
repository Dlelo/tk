import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ShipmentEditPage } from './shipment-edit.page';
import { ShipmentsService } from '@ops/data-access';

describe('ShipmentEditPage', () => {
  let fixture: ComponentFixture<ShipmentEditPage>;
  let component: ShipmentEditPage;

  let shipmentsService: {
    getShipmentById: jest.Mock;
    updateShipment: jest.Mock;
  };

  const shipment = {
    id: 'shipment-123',
    reference: 'SHP-001',
    customerName: 'Acme Ltd',
    origin: 'Nairobi',
    destination: 'Mombasa',
    status: 'pending',
    priority: 'standard',
    eta: '2026-08-20',
    weightKg: 10,
    assignedDriver: 'John',
    notes: 'Handle carefully',
    lastUpdated: '2026-08-01T10:00:00Z',
  };

  beforeEach(async () => {
    shipmentsService = {
      getShipmentById: jest.fn().mockReturnValue(of(shipment)),
      updateShipment: jest.fn().mockReturnValue(of(shipment)),
    };

    await TestBed.configureTestingModule({
      imports: [
        ShipmentEditPage,
      ],
      providers: [
        {
          provide: ShipmentsService,
          useValue: shipmentsService,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => 'shipment-123',
              },
            },
          },
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(
      ShipmentEditPage
    );

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should require origin', () => {
    const origin =
      component['form'].controls.origin;

    origin.setValue('');

    expect(
      origin.hasError('required')
    ).toBe(true);
  });

  it('should reject negative weight', () => {
    const weight =
      component['form'].controls.weightKg;

    weight.setValue(-1);

    expect(
      weight.hasError('min')
    ).toBe(true);
  });

  it('should not save while already saving', () => {
    component['saving'].set(true);

    component['onSave']();

    expect(
      shipmentsService.updateShipment
    ).not.toHaveBeenCalled();
  });
});