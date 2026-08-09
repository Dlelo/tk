import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { ShipmentsService } from './shipments.service';
import { Shipment } from './models';

describe('ShipmentsService', () => {
  let service: ShipmentsService;
  let httpMock: HttpTestingController;

  const shipment1: Shipment = {
    id: '1',
    reference: 'SHP-001',
    customerName: 'Acme Ltd',
    origin: 'Nairobi',
    destination: 'Mombasa',
    status: 'pending',
    priority: 'standard',
    eta: '2026-08-10',
    weightKg: 10,
    assignedDriver: 'John',
    notes: '',
    lastUpdated: '2026-08-08T10:00:00Z',
  };

  const shipment2: Shipment = {
    id: '2',
    reference: 'SHP-002',
    customerName: 'Beta Ltd',
    origin: 'Kisumu',
    destination: 'Nakuru',
    status: 'delayed',
    priority: 'high',
    eta: '2026-08-09',
    weightKg: 20,
    assignedDriver: 'Peter',
    notes: '',
    lastUpdated: '2026-08-08T10:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ShipmentsService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: Router,
          useValue: {
            navigate: jest.fn(),
          },
        },
      ],
    });

    service = TestBed.inject(ShipmentsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should load shipments and update state', () => {
    service.loadShipments();

    const request = httpMock.expectOne('/api/shipments');

    expect(request.request.method).toBe('GET');

    request.flush([shipment1, shipment2]);

    expect(service.shipments()).toEqual([
      shipment1,
      shipment2,
    ]);

    expect(service.totalCount()).toBe(2);
    expect(service.delayedCount()).toBe(1);
    expect(service.loading()).toBe(false);
  });

  it('should filter shipments by search query', () => {
    service.loadShipments();

    const request = httpMock.expectOne('/api/shipments');

    request.flush([shipment1, shipment2]);

    service.searchShipments('acme');

    expect(service.shipments()).toEqual([shipment1]);
  });

  it('should restore all shipments when search is cleared', () => {
    service.loadShipments();

    const request = httpMock.expectOne('/api/shipments');

    request.flush([shipment1, shipment2]);

    service.searchShipments('acme');

    expect(service.shipments()).toEqual([shipment1]);

    service.searchShipments('');

    expect(service.shipments()).toEqual([
      shipment1,
      shipment2,
    ]);
  });

  it('should return cached shipment without making another HTTP request', () => {
    service.loadShipments();

    const request = httpMock.expectOne('/api/shipments');

    request.flush([shipment1]);

    service.getShipmentById('1').subscribe((shipment) => {
      expect(shipment).toEqual(shipment1);
    });

    httpMock.expectNone('/api/shipments/1');
  });

  it('should update shipment and update local state', () => {
    service.loadShipments();

    const loadRequest =
      httpMock.expectOne('/api/shipments');

    loadRequest.flush([shipment1]);

    const updatedShipment: Shipment = {
      ...shipment1,
      status: 'delivered',
    };

    service
      .updateShipment('1', {
        status: 'delivered',
      })
      .subscribe((shipment) => {
        expect(shipment).toEqual(updatedShipment);
      });

    const updateRequest = httpMock.expectOne(
      '/api/shipments/1'
    );

    expect(updateRequest.request.method).toBe('PUT');

    expect(updateRequest.request.body).toEqual({
      status: 'delivered',
    });

    updateRequest.flush(updatedShipment);

    expect(service.shipments()).toEqual([
      updatedShipment,
    ]);
  });

  it('should mark shipment as delivered', () => {
    service.loadShipments();

    const request = httpMock.expectOne('/api/shipments');

    request.flush([shipment1]);

    service.markDelivered(shipment1);

    expect(service.shipments()[0].status).toBe(
      'delivered'
    );

    expect(service.shipments()[0].id).toBe('1');
    expect(service.shipments()[0].lastUpdated).toBeTruthy();
  });

  it('should delete shipment and remove it from local state', () => {
    service.loadShipments();

    const loadRequest =
      httpMock.expectOne('/api/shipments');

    loadRequest.flush([
      shipment1,
      shipment2,
    ]);

    service.deleteShipment('1').subscribe();

    const deleteRequest =
      httpMock.expectOne('/api/shipments/1');

    expect(deleteRequest.request.method).toBe(
      'DELETE'
    );

    deleteRequest.flush(null);

    expect(service.shipments()).toEqual([
      shipment2,
    ]);

    expect(service.totalCount()).toBe(1);
  });

  it('should return the correct status configuration', () => {
    expect(
      service.statusConfig('pending').label
    ).toBe('Pending');

    expect(
      service.statusConfig('delayed').label
    ).toBe('Delayed');

    expect(
      service.statusConfig('delivered').label
    ).toBe('Delivered');
  });
});