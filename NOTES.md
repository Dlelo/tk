# User experience improvements

This improves the overall look and feel of the operations dasboard
## Sign in button 
- text is now centered.
- When user session has expired, take the user to the login page instead of not showing the navigation.
## ops-kpi-card 
- Equal card heights.
- Values align vertically.
## dashboard
- Responsive dashboard layout.
- Made dashboard content area scrollable. This keeps the page header/KPI area fixed while users scroll through operational data.
- Improved dashboard layout:
Status breakdown = quick health overview
Delayed shipments = immediate action queue
Recent activity = detailed operational history.
- Added empty states for recent activity, delayed shipments production dashboards need predictable states.
- Clickable <li> without accessibility added role buttons.
- Added spacing, hover states.
## Shipment list
- Real-time search with debounce
- Sticky table headers for the user to know which column is which, even at bottom of list
- Sorting with visual indicators
- Tooltips for truncated content hence hidden information for operations.
- Icon-based actions with tooltips
- Responsive design (desktop → tablet → mobile)
- Loading and empty states
- Visual feedback (hover, active, focus states)
- Accessibility (ARIA labels, keyboard navigation)

## Shipment details
- Fixed navigation buttons to properly enabled/disabled. It is clear to the user which direction is available.
- Custom dialog with loading state to confirm deltion to prevent costly mistakes.
- Loading state using spinners and delete loading state for the user to know what is happening.
Retry button on errors for error recovery.

## Edit shipment
- Added loading, saving, validation, and error feedback, plus responsive form behavior.


# Maintainability
## Shipment list
- Use of reactive signals for predictable state flow Single Source of Truth - All settings flow through one service.
- Clean code separations for easier maintenance.
- Shared reusable utils
- Semantic media queries to easy responsiveness updated.
-  takeUntilDestroyed to prevent memory leaks.
## Shipment details
- Centralized signals thus easier to debug issues
## Edit shipment
- Introduced strongly typed reactive forms and explicit API payloads, with clearer separation between the page and ShipmentsService.


# Performance improvement
## Dashboard
Added on 
```
changeDetection: ChangeDetectionStrategy.OnPush
```
Hence fewer render cycles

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
## Shipment list
- Reactive signals for all states.
- Computed properties for derived data hence cache results

```
protected readonly filtered = computed(() => {
  const shipments = this.shipmentsService.shipments();
  // Only recomputes when shipments change
});

```

- Used 300ms debounce and distinctUntilChanged results to fewer API calls.

- Update only changed items

```
trackBy for ngFor 

```
- Memory cleanup using 
``` takeUntilDestroyed
```
- Data Lookup	Map() for O(1) customer lookup compared to previous Array loop O(n) resulting to faster customer email resolutions.
## Settings
- Signal based reactivity thus, instant UI Updates:
Changes reflect immediately without full page reload.
Reduced Render Cycles - Only affected components re-render
## Edit shipment
- Added OnPush, removed unnecessary reactive effect(), and reduced customer API calls with debounced blur validation.
- Updated shipment state immutably and centralized cache/store updates in the service.

# Reliability

## Dashboard
- Rich empty states UI to give the user clear feedback.
## Shipment list
- Error handling for graceful fallbacks to ensure operation dashboard continues working.
- Rich empty states UI to give the user clear feedback.
- Page bound checking using robust pagination.
## settings
- Setting saved automatically, operations teams never lose their settings.
## Edit shipment
- Removed timeout-based navigation, added proper loading/error handling, prevented duplicate submissions, and synchronized the cache after updates.


# One small improvement you think the operations team would appreciate.
 ##Sorting that survives navigation transforms how operations teams work. It is productivity multiplier as follows:
 - One click prioritizes shipment views resulting to more focus and faster workflow.
 - No need to remember filters/sorts thus less cognitive load.

## Dark mode - was a small quickwin to help operations team members redue strain to their eyes and be more satisfied with their job.



