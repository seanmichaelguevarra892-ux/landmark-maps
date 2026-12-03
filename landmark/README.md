# Landmark Maps — San Vicente, Camarines Norte

A responsive web map for exploring tourist destinations, barangays and directions in
San Vicente, Camarines Norte. It is the web conversion of the midterm Android app
(LocMe) and works in **guest mode**: no account or login is needed.

**Student:** [Your full name]  
**Section / Course:** [Section] — IS107 Application Development and Emerging Technologies  
**Instructor:** [Instructor name]

**Live website:** [paste your https://....onrender.com address here after you deploy]  
**Hosting guide:** see [DEPLOY.md](DEPLOY.md)

## Features

- Interactive map of San Vicente (Leaflet + OpenStreetMap), light and dark map styles
- Tourist destinations with category markers, photos, details and a map legend
- Explore by barangay: clickable barangay boundaries, destination counts, sidebar filter
- Search destinations and barangays instantly, or search the map for real places
  (roads, shops, landmarks) inside San Vicente
- In-app directions by car, on foot or by bike, with distance, travel time and steps
- "My Location" using the browser's geolocation
- Favorites and Recently Viewed, saved on the visitor's own device (no account)
- First-visit welcome guide and a button to clear saved places
- Works on phones, tablets and laptops

## Emerging technologies used

- **OpenStreetMap + Leaflet** for web mapping
- **OSRM** (routing) and **Nominatim** (place search), both open geospatial services
- **Browser Geolocation API**

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Leaflet, react-leaflet, HTML/CSS/JavaScript |
| Backend | Node.js, Express |
| Database | MySQL (XAMPP), accessed with mysql2 |
| Map data | OpenStreetMap tiles, OSRM routing, Nominatim search |

## Requirements

- Node.js 20 or newer
- XAMPP (MySQL) or any MySQL server
- Internet connection (map tiles, routing and search are online services)
- Chrome, Edge, Firefox or Safari (current versions)

## Installation

### 1. Database

1. Start **MySQL** in the XAMPP Control Panel.
2. Create a database named `landmark_db` (phpMyAdmin or HeidiSQL).
3. Import `database/schema.sql` into `landmark_db`.

### 2. Backend

```bash
cd server
npm install
```

Create `server/.env` (copy `.env.example`) and set your MySQL details:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=landmark_db
DB_PORT=3306
DB_SSL=false
```

Start the server:

```bash
npm start
```

Check it at http://localhost:5000 and http://localhost:5000/api/test-db

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

Open the address shown by Vite, normally http://localhost:5173

For a production build: `npm run build`. After building, `npm start` in `server` serves the
whole website at http://localhost:5000, which is also how it runs when hosted online.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tourist-spots` | List all tourist destinations |
| GET | `/api/tourist-spots/:id` | One destination |
| GET | `/api/barangays` | List all barangays |
| GET | `/api/barangays/:id` | One barangay |
| GET | `/api/test-db` | Database connection check |

## Folder structure

```
landmark/
├── client/        React + Vite web app
│   ├── public/    images and GeoJSON boundary files
│   └── src/       components, services, styles
├── server/        Express API (routes, db connection, scripts/importSchema.js)
├── database/      schema.sql
├── DEPLOY.md      how to put the website online
├── TESTING_CHECKLIST.md
└── README.md
```

## Notes and limitations

- **Barangay boundaries are approximate.** They come from a simplified national
  dataset and some shapes do not follow roads and rivers exactly.
- Routing and place search use free public servers (OSRM by FOSSGIS, Nominatim by the
  OpenStreetMap Foundation). They have usage limits and no uptime guarantee, which is
  fine for demonstration but not for heavy public traffic. Place search runs only when
  the user presses Enter or the search button, as the Nominatim policy requires.
- Favorites and recently viewed places are stored in the browser (`localStorage`),
  so they do not follow a user to another device.
- The app is online-only.

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Dark map tiles © CARTO
- Routing: OSRM, hosted by FOSSGIS
- Place search: Nominatim
- Maps library: [Leaflet](https://leafletjs.com)
