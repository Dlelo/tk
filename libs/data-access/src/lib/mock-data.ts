import {
  Customer,
  Shipment,
  ShipmentEvent,
  ShipmentPriority,
  ShipmentStatus,
  UserSettings,
} from './models';

export const STATUS_OPTIONS: ShipmentStatus[] = [
  'pending',
  'in-transit',
  'delivered',
  'delayed',
  'cancelled',
];

const PRIORITIES: ShipmentPriority[] = ['low', 'standard', 'high', 'express'];

const CITIES = [
  'Rotterdam',
  'Hamburg',
  'Antwerp',
  'Nairobi',
  'Mombasa',
  'Durban',
  'Lagos',
  'Accra',
  'Barcelona',
  'Genoa',
  'Piraeus',
  'Felixstowe',
  'Gdansk',
  'Marseille',
  'Valencia',
  'Alexandria',
];

const FIRST_NAMES = [
  'Amara', 'Jonas', 'Wanjiru', 'Pieter', 'Fatima', 'Lars', 'Adaeze', 'Sofia',
  'Kwame', 'Ingrid', 'Tunde', 'Marta', 'Otieno', 'Hans', 'Zainab', 'Elena',
];

const LAST_NAMES = [
  'Okafor', 'van Dijk', 'Kamau', 'Schmidt', 'Mensah', 'Bakker', 'Diallo',
  'Rossi', 'Njoroge', 'Larsen', 'Adeyemi', 'Kowalski', 'Omondi', 'Weber',
];

const COMPANIES = [
  'Northwind Freight', 'Savanna Logistics', 'BlueWave Shipping', 'TransEuro BV',
  'Kilimani Cargo', 'Atlas Forwarding', 'Harbor & Sons', 'Equator Express',
  'Baltic Carriers', 'Sahara Routes Ltd',
];

const DRIVERS = [
  'M. Otieno', 'K. de Vries', 'A. Diallo', 'J. Kowalski', 'S. Mwangi',
  'P. Lindgren', 'B. Adeyemi', 'T. Fischer', 'L. Moretti', 'N. Haddad',
];

const NOTES = [
  'Customs cleared at origin.',
  'Fragile cargo, handle with care.',
  'Customer requested delivery before noon.',
  'Temperature controlled container.',
  'Awaiting customs documentation.',
  'Re-routed due to port congestion.',
  '',
  '',
  '',
];

// Deterministic PRNG so every candidate sees the same data set.
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function buildCustomers(): Customer[] {
  const customers: Customer[] = [];
  for (let i = 0; i < 40; i++) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const company = pick(COMPANIES);
    customers.push({
      id: `CUST-${(i + 1).toString().padStart(3, '0')}`,
      name: `${first} ${last}`,
      company,
      email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@${company
        .toLowerCase()
        .replace(/[^a-z]/g, '')}.example.com`,
    });
  }
  return customers;
}

export function buildShipments(customers: Customer[]): Shipment[] {
  const shipments: Shipment[] = [];
  for (let i = 0; i < 220; i++) {
    const customer = pick(customers);
    const origin = pick(CITIES);
    let destination = pick(CITIES);
    while (destination === origin) {
      destination = pick(CITIES);
    }
    const statusRoll = rand();
    const status: ShipmentStatus =
      statusRoll < 0.35
        ? 'in-transit'
        : statusRoll < 0.55
          ? 'pending'
          : statusRoll < 0.8
            ? 'delivered'
            : statusRoll < 0.93
              ? 'delayed'
              : 'cancelled';
    const createdOffset = -Math.floor(rand() * 30) - 1;
    const etaOffset =
      status === 'delivered' ? createdOffset + Math.floor(rand() * 6) : Math.floor(rand() * 14) - 2;
    shipments.push({
      id: `SHP-${(1000 + i).toString()}`,
      reference: `REF-${origin.slice(0, 3).toUpperCase()}-${(2400 + i).toString()}`,
      origin,
      destination,
      status,
      customerId: customer.id,
      customerName: customer.name,
      weightKg: Math.round((50 + rand() * 18000) * 10) / 10,
      priority: pick(PRIORITIES),
      eta: daysFromNow(etaOffset),
      createdAt: daysFromNow(createdOffset),
      lastUpdated: daysFromNow(Math.max(createdOffset, -3) + rand()),
      assignedDriver: rand() > 0.2 ? pick(DRIVERS) : '',
      notes: pick(NOTES),
    });
  }
  return shipments;
}

export function buildEvents(shipment: Shipment): ShipmentEvent[] {
  const count = 2 + Math.floor(rand() * 4);
  const events: ShipmentEvent[] = [];
  const templates = [
    `Picked up in ${shipment.origin}`,
    'Departed origin terminal',
    'Customs inspection completed',
    'Arrived at transit hub',
    `Out for delivery in ${shipment.destination}`,
    'Delivery confirmed by recipient',
  ];
  for (let i = 0; i < count; i++) {
    events.push({
      id: `EVT-${shipment.id}-${i}`,
      shipmentId: shipment.id,
      timestamp: daysFromNow(-(count - i) * 1.3),
      location: i === 0 ? shipment.origin : i === count - 1 ? shipment.destination : pick(CITIES),
      description: templates[Math.min(i, templates.length - 1)],
    });
  }
  return events;
}

export const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'Ops Manager',
  email: 'ops@companylogistics.example.com',
  theme: 'light',
  refreshIntervalSeconds: 30,
  compactTables: false,
  notificationsEnabled: true,
};
