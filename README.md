# Company Logistics — Operations Dashboard

An internal dashboard used by our operations team to track shipments across
Europe and Africa. The backend is mocked in the browser, so no API server is
needed — data resets on a full page reload.

## Getting started

Requires Node 20+.

```sh
npm install
npx nx serve ops-dashboard
```

Then open http://localhost:4200 and sign in with any email and a password of
at least 4 characters.

Other useful commands:

```sh
npx nx build ops-dashboard   # production build
npx nx lint ops-dashboard    # lint a project (or: npx nx run-many -t lint)
npx nx graph                 # visualize the workspace
```

## Your task

We've noticed several issues in the Operations Dashboard and we'd like you to
improve the experience before releasing it to production.

Please spend no more than **120 minutes** on this exercise.

Focus on areas you think provide the most value. If you see opportunities to
improve performance, maintainability, reliability, or user experience, feel
free to make reasonable assumptions and document them.

### Optional, if you have time left

After stabilizing the application, pick **one** small improvement you think the
operations team would appreciate, and build it. A few ideas people have
mentioned in passing — interpret them however you see fit, or bring your own:

- A nicer filtering experience
- Favorites / bookmarked shipments
- A "recently viewed" section
- Export
- Dark mode
- Sorting that survives navigation

## What to hand in

- Your changes, as commits with meaningful messages
- A short `NOTES.md`: what you found, what you fixed, what you'd do next with
  more time, and any assumptions you made

## Workspace layout

```
apps/ops-dashboard        — application shell, routing, auth
libs/feature/dashboard    — dashboard page
libs/feature/shipments    — shipment list / detail / edit
libs/feature/settings     — profile & settings page
libs/data-access          — API services, models, mock backend
libs/ui                   — shared presentational components
libs/util                 — shared helpers
```
