# Testing Checklist — Landmark Maps

Tester: ____________  Date: ____________  Browser(s): ____________

Mark each row: ✅ pass  ❌ fail (write what happened)  — n/a

## 1. Starting up
| # | Test | Result | Notes |
|---|---|---|---|
| 1 | Server starts and http://localhost:5000/api/test-db shows "connected" | | |
| 2 | Client opens with no red errors in the browser Console (F12) | | |
| 3 | Welcome card appears on the first visit and does not return after closing | | |
| 4 | Destinations load and show on the map and in the sidebar | | |

## 2. Map and barangays
| # | Test | Result | Notes |
|---|---|---|---|
| 5 | 9 barangays are listed and the counts add up to the total destinations | | |
| 6 | Clicking a barangay on the map zooms to it and filters the list | | |
| 7 | Clicking a barangay in the sidebar highlights it on the map | | |
| 8 | "All Barangays" / "Reset map" returns to the full view | | |
| 9 | Map Settings → Barangay Boundaries toggles the outlines | | |
| 10 | Light and Dark map both work, and panels stay readable in dark mode | | |

## 3. Search and categories
| # | Test | Result | Notes |
|---|---|---|---|
| 11 | Typing in the search box filters destinations instantly | | |
| 12 | Category filter works and combines with search | | |
| 13 | "Search the map for …" returns places inside San Vicente | | |
| 14 | A nonsense search shows "No places found" | | |
| 15 | Selecting a map-search result shows a pin and the details panel | | |

## 4. Destination details, favorites, recents
| # | Test | Result | Notes |
|---|---|---|---|
| 16 | Clicking a marker or list item opens the details panel | | |
| 17 | Add to Favorites / remove from Favorites works | | |
| 18 | Favorites and Recently Viewed are still there after reloading the page | | |
| 19 | "Clear my saved places" empties both lists | | |

## 5. Directions
| # | Test | Result | Notes |
|---|---|---|---|
| 20 | Start from "San Vicente town center" → route is drawn with time and distance | | |
| 21 | Drive, Walk and Cycle each recalculate the route | | |
| 22 | Show steps lists turn-by-turn instructions | | |
| 23 | Clear route removes the line; opening another destination clears it too | | |
| 24 | "My location" works after allowing location access | | |
| 25 | Denying location falls back to the town center with a message | | |
| 26 | "Open in Google Maps" opens a new tab | | |

## 6. Problem situations
| # | Test | Result | Notes |
|---|---|---|---|
| 27 | Server stopped → page shows "Unable to load…" and does not crash | | |
| 28 | Internet off → directions and map search show a clear error message | | |
| 29 | No console errors after 5 minutes of normal use | | |

## 7. Devices and browsers (resize the window or use F12 device mode)
| # | Test | Result | Notes |
|---|---|---|---|
| 30 | Laptop (1366 px wide): nothing overlaps or is cut off | | |
| 31 | Tablet (820 px): legend hides while a destination panel is open | | |
| 32 | Phone (390 px): sidebar on top, map below, panel appears as a bottom sheet | | |
| 33 | Phone: a route stays visible above the bottom sheet | | |
| 34 | Chrome | | |
| 35 | Microsoft Edge | | |
| 36 | Real phone (Android or iOS) over Wi-Fi | | |

## Summary
Passed: ___ / 36   Failed: ___   Notes: ______________________________
