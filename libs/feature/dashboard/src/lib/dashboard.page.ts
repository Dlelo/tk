import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { DashboardStats, ShipmentsService } from '@ops/data-access';
import { KpiCard, KpiData, PageHeader, Spinner, StatusBadge } from '@ops/ui';
import { formatWeight } from '@ops/util';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'ops-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KpiCard, PageHeader, Spinner, StatusBadge, DatePipe],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  protected readonly shipmentsService = inject(ShipmentsService);

  protected readonly loadingStats = signal(true);
  protected readonly stats = signal<DashboardStats | null>(null);

  protected statsCards: KpiData[] = [];

  protected readonly recentShipments = computed(() =>
    [...this.shipmentsService.shipments()]
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
      .slice(0, 6)
  );

  protected readonly delayedShipments = computed(() =>
    [...this.shipmentsService.shipments()]
      .filter((shipment) => shipment.status.toLowerCase() === 'delayed')
      .sort((a, b) => new Date(a.eta).getTime() - new Date(b.eta).getTime())
      .slice(0, 5)
  );

  constructor() {
    effect(() => {
      if (this.shipmentsService.shipments().length === 0) {
        this.shipmentsService.loadShipments();
      }
    });
  }

  ngOnInit(): void {
    this.loadStats();
    this.shipmentsService.loadShipments();
    setInterval(() => {
      this.loadStats();
      this.shipmentsService.loadShipments();
    }, 15000);
  }

  loadStats(): void {
    this.loadingStats.set(true);
    this.http.get<DashboardStats>('/api/stats').subscribe({
      next: (s) => {
        this.stats.set(s);
        this.updateCards(s);
        this.loadingStats.set(false);
      },
      error: () => {
        // TODO: handle this properly
      },
    });
  }

  private updateCards(s: DashboardStats): void {
    if (this.statsCards.length === 0) {
      this.statsCards = [
        { label: 'Active shipments', value: s.total, hint: 'across all lanes' },
        { label: 'In transit', value: s.inTransit },
        { label: 'Delayed', value: s.delayed, hint: 'needs attention' },
        { label: 'On-time rate', value: s.onTimeRate + '%' },
        { label: 'Total weight', value: formatWeight(s.totalWeightKg) },
      ];
    } else {
      this.statsCards[0].value = s.total;
      this.statsCards[1].value = s.inTransit;
      this.statsCards[2].value = s.delayed;
      this.statsCards[3].value = s.onTimeRate + '%';
      this.statsCards[4].value = formatWeight(s.totalWeightKg);
    }
  }

  protected readonly statusBreakdown = computed(() => {

    const shipments = this.shipmentsService.shipments();

    const statuses = [
      'pending',
      'in-transit',
      'delivered',
      'delayed',
      'cancelled'
    ];

    return statuses.map(status => {

      const count = shipments.filter(
        s => s.status === status
      ).length;


      return {
        status,
        count,
        pct: shipments.length
          ? Math.round((count / shipments.length) * 100)
          : 0
      };

    });

  });
  timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  openShipment(id: string): void {
    this.router.navigate(['shipment', id]);
  }
}
