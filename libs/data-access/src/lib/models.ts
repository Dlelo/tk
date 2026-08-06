export type ShipmentStatus =
  | 'pending'
  | 'in-transit'
  | 'delivered'
  | 'delayed'
  | 'cancelled';

export type ShipmentPriority = 'low' | 'standard' | 'high' | 'express';

export interface Shipment {
  id: string;
  reference: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  customerId: string;
  customerName: string;
  weightKg: number;
  priority: ShipmentPriority;
  eta: string;
  createdAt: string;
  lastUpdated: string;
  assignedDriver: string;
  notes: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
}

export interface ShipmentEvent {
  id: string;
  shipmentId: string;
  timestamp: string;
  location: string;
  description: string;
}

export interface DashboardStats {
  total: number;
  inTransit: number;
  delayed: number;
  deliveredToday: number;
  onTimeRate: number;
  totalWeightKg: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface UserSettings {
  displayName: string;
  email: string;
  theme: 'light' | 'dark';
  refreshIntervalSeconds: number;
  compactTables: boolean;
  notificationsEnabled: boolean;
}
