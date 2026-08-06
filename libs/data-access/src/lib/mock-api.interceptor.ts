import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, throwError, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import {
  buildCustomers,
  buildEvents,
  buildShipments,
  DEFAULT_SETTINGS,
} from './mock-data';
import { DashboardStats, Shipment, UserSettings } from './models';

/**
 * In-memory fake backend. All data lives for the duration of the browser
 * session and resets on a full page reload.
 */
const customers = buildCustomers();
const shipments = buildShipments(customers);
const eventsByShipment = new Map(shipments.map((s) => [s.id, buildEvents(s)]));
let settings: UserSettings = { ...DEFAULT_SETTINGS };
let statsCalls = 0;

function respond<T>(body: T, delayMs: number): Observable<HttpEvent<T>> {
  return timer(delayMs).pipe(
    mergeMap(() => of(new HttpResponse({ status: 200, body })))
  );
}

function fail(status: number, message: string, delayMs = 300): Observable<never> {
  return timer(delayMs).pipe(
    mergeMap(() =>
      throwError(
        () => new HttpErrorResponse({ status, statusText: message, error: { message } })
      )
    )
  );
}

function baseLatency(): number {
  return 150 + Math.random() * 250;
}

function isAuthorized(req: HttpRequest<unknown>): boolean {
  const header = req.headers.get('Authorization') ?? '';
  return /^Bearer mock-token-/.test(header);
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    return next(req);
  }
  const path = url.pathname;
  const segments = path.split('/').filter(Boolean); // ['api', 'shipments', ...]

  // POST /api/auth/login
  if (req.method === 'POST' && path === '/api/auth/login') {
    const body = req.body as { email?: string; password?: string };
    if (!body?.email || !body?.password || body.password.length < 4) {
      return fail(401, 'Invalid credentials');
    }
    return respond(
      {
        token: `mock-token-${Math.random().toString(36).slice(2)}`,
        user: {
          id: 'USR-1',
          name: settings.displayName,
          email: body.email,
          role: 'operations',
        },
      },
      baseLatency()
    );
  }

  // GET /api/stats — flaky upstream aggregation service
  if (req.method === 'GET' && path === '/api/stats') {
    statsCalls++;
    if (statsCalls % 4 === 0) {
      return fail(500, 'Aggregation service unavailable', 600);
    }
    const today = new Date().toDateString();
    const stats: DashboardStats = {
      total: shipments.length,
      inTransit: shipments.filter((s) => s.status === 'in-transit').length,
      delayed: shipments.filter((s) => s.status === 'delayed').length,
      deliveredToday: shipments.filter(
        (s) => s.status === 'delivered' && new Date(s.lastUpdated).toDateString() === today
      ).length,
      onTimeRate:
        Math.round(
          (shipments.filter((s) => s.status !== 'delayed' && s.status !== 'cancelled').length /
            shipments.length) *
            1000
        ) / 10,
      totalWeightKg: shipments.reduce((acc, s) => acc + s.weightKg, 0),
    };
    return respond(stats, baseLatency());
  }

  // GET /api/customers
  if (req.method === 'GET' && path === '/api/customers') {
    return respond(customers, baseLatency());
  }

  // GET /api/customers/check?name=...
  if (req.method === 'GET' && path === '/api/customers/check') {
    const name = (url.searchParams.get('name') ?? '').trim().toLowerCase();
    const exists = customers.some((c) => c.name.toLowerCase() === name);
    return respond({ exists }, baseLatency());
  }

  // GET /api/shipments
  if (req.method === 'GET' && path === '/api/shipments') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const status = url.searchParams.get('status') ?? '';
    let result = shipments;
    if (q) {
      result = result.filter(
        (s) =>
          s.reference.toLowerCase().includes(q) ||
          s.origin.toLowerCase().includes(q) ||
          s.destination.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q)
      );
    }
    if (status) {
      result = result.filter((s) => s.status === status);
    }
    // Broad queries hit a slower index upstream.
    const latency = 200 + Math.max(0, 7 - q.length) * 140 + Math.random() * 150;
    return respond([...result], latency);
  }

  // /api/shipments/:id and /api/shipments/:id/events
  if (segments[1] === 'shipments' && segments[2]) {
    const id = segments[2];
    const idx = shipments.findIndex((s) => s.id === id);

    if (req.method === 'GET' && segments[3] === 'events') {
      if (idx === -1) return fail(404, 'Shipment not found');
      return respond(eventsByShipment.get(id) ?? [], baseLatency());
    }

    if (req.method === 'GET') {
      if (idx === -1) return fail(404, 'Shipment not found');
      return respond({ ...shipments[idx] }, baseLatency());
    }

    if (req.method === 'PUT') {
      if (!isAuthorized(req)) return fail(401, 'Session expired');
      if (idx === -1) return fail(404, 'Shipment not found');
      const body = req.body as Shipment;
      const updated: Shipment = {
        ...body,
        id,
        createdAt: shipments[idx].createdAt,
        lastUpdated: new Date().toISOString(),
      };
      shipments[idx] = updated;
      return respond({ ...updated }, baseLatency() + 200);
    }

    if (req.method === 'DELETE') {
      if (!isAuthorized(req)) return fail(401, 'Session expired');
      if (idx === -1) return fail(404, 'Shipment not found');
      shipments.splice(idx, 1);
      return respond({ ok: true }, baseLatency());
    }
  }

  // GET/PUT /api/settings
  if (path === '/api/settings') {
    if (req.method === 'GET') {
      return respond({ ...settings }, baseLatency());
    }
    if (req.method === 'PUT') {
      settings = { ...settings, ...(req.body as Partial<UserSettings>) };
      return respond({ ...settings }, baseLatency());
    }
  }

  return fail(404, `No mock handler for ${req.method} ${path}`);
};
