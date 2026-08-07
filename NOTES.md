# User experience improvements

This improves the overall look and feel of the operations dasboard
### Sign in button 
- text is now centered.
- When user session has expired, take the user to the login page instead of not showing the navigation.
### ops-kpi-card 
- Equal card heights.
- Values align vertically.
### dashboard
- Responsive dashboard layout.
- Made dashboard content area scrollable. This keeps the page header/KPI area fixed while users scroll through operational data.
- Improved dashboard layout:
Status breakdown = quick health overview
Delayed shipments = immediate action queue
Recent activity = detailed operational history.
- Added empty states for recent activity, delayed shipments production dashboards need predictable states.
- Clickable <li> without accessibility added role buttons.
- Added spacing, hover states.

# Maintainability


# Performance improvement
```
getDelayedShipments().slice(0, 5)

```
executes every change detection cycle.

Moved to computed signal

```
 protected readonly delayedShipments = computed(() =>
    [...this.shipmentsService.shipments()]
      .filter((shipment) => shipment.status.toLowerCase() === 'delayed')
      .sort((a, b) => new Date(a.eta).getTime() - new Date(b.eta).getTime())
      .slice(0, 5)
  );

  ```


