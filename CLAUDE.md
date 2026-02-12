# Sweden Vulnerable Areas Map

## Project Overview

Static web app that visualizes vulnerable areas in Sweden on an interactive map, using official GeoJSON data from the Swedish Police (December 2025).

## Tech Stack

- Vanilla JavaScript (no build process, no framework)
- Leaflet.js — map rendering
- Proj4.js — coordinate transformation (EPSG:3006 → WGS84)
- Mapbox — base map tiles (requires access token in `config.js`)

## File Structure

| File | Purpose |
|------|---------|
| `index.html` | HTML structure, CDN links with SRI hashes |
| `app.js` | All application logic: map init, GeoJSON loading, search, legend |
| `styles.css` | Styling with CSS custom properties, slim white header |
| `uso_2025.geojson` | Source data — 65 features (Polygon + MultiPolygon) |
| `config.js` | Mapbox token (gitignored, create from `config.example.js`) |

## Key Details

- **Coordinate system**: GeoJSON uses EPSG:3006 (Swedish). Transformed to WGS84 at runtime via Proj4.
- **Geometry types**: Data contains both `Polygon` and `MultiPolygon` features. Code handles both.
- **Initial view**: Centered on Stockholm (59.3293, 18.0686), zoom 11.
- **Categories**: Two types — "Utsatt område" (yellow) and "Särskilt utsatt område" (red, striped pattern in legend).
- **Header**: Slim white bar — title and data source on the left, legend and GitHub link on the right. Tooltips drop downward and render above the map's search bar via z-index layering.
- **Search**: On-map search bar (top-right) filters areas by name, zooms and highlights on selection.
- **CDN dependencies**: Leaflet and Proj4 loaded from CDN with SRI integrity hashes.
- **No package manager**: All dependencies are CDN-based. No npm/node_modules.
- **Error handling**: Dependency checks before init, loading spinner, user-facing error messages.

## CSS Architecture

- CSS custom properties in `:root` for colors, z-index scale, and font-family.
- Z-index scale: map (1) < search (10) < header-content (20) < tooltip-arrow (30) < tooltip (31). Header must stay above search so legend tooltips are visible.

## Running Locally

```bash
python3 -m http.server 8000
# Then open http://localhost:8000
```

Requires `config.js` with a valid Mapbox access token. Copy from `config.example.js`.

## Conventions

- No build step — edit files directly
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`
- Keep it simple — vanilla JS, no unnecessary abstractions
