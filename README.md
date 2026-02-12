# Sweden Vulnerable Areas Map

An interactive web application for visualizing vulnerable areas in Sweden based on official GeoJSON data from the Swedish Police, published in December 2025.

![Screenshot](screenshot.jpg)

## Features

- **Interactive Map**: Built with Leaflet.js and Mapbox, featuring zoom, pan, and click-to-inspect
- **Color-Coded Categories**:
  - Yellow for "Utsatt område" (Vulnerable Area)
  - Red for "Särskilt utsatt område" (Especially Vulnerable Area)
- **Search**: Find areas by name with instant results and auto-zoom
- **Area Details**: Click any area to see name, local police area, category, and start date
- **Legend with Tooltips**: Hover over info icons to learn what each category means
- **Loading & Error States**: Visual feedback while data loads, clear error messages if something fails
- **Responsive Design**: Works on desktop and mobile

## Data Source

The map displays data from the Swedish Police (Polisen) published on [polisen.se](https://polisen.se/om-polisen/polisens-arbete/utsatta-omraden/). The GeoJSON file (`uso_2025.geojson`) contains 65 vulnerable areas across Sweden, using both Polygon and MultiPolygon geometries in the EPSG:3006 coordinate system.

## Technical Details

- **Map Library**: Leaflet.js with Mapbox base tiles
- **Coordinate Transformation**: EPSG:3006 (Swedish) to WGS84 via Proj4.js
- **Security**: CDN resources use Subresource Integrity (SRI) hashes
- **No Build Step**: Vanilla JavaScript, plain CSS, static HTML

## Setup

### Mapbox Access Token

1. Create a free account at [Mapbox](https://www.mapbox.com/)
2. Get your access token from [Mapbox Access Tokens](https://account.mapbox.com/access-tokens/)
3. Copy the example config file and add your token:

   ```bash
   cp config.example.js config.js
   ```

4. Open `config.js` and replace `YOUR_MAPBOX_ACCESS_TOKEN_HERE` with your actual token:

   ```javascript
   const MAPBOX_ACCESS_TOKEN = 'pk.your_actual_token_here';
   ```

**Note:** `config.js` is gitignored to keep your access token out of version control.

### Running Locally

Start a local web server from the project directory:

```bash
# Python 3
python3 -m http.server 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## File Structure

- `index.html` — HTML structure with CDN links and SRI hashes
- `styles.css` — Styling with CSS custom properties
- `app.js` — Application logic: map, GeoJSON loading, search, legend
- `uso_2025.geojson` — GeoJSON data of vulnerable areas in Sweden
- `config.example.js` — Configuration template
- `config.js` — Your local config with Mapbox token (gitignored)

## License

This project uses GeoJSON data from Polisen. Please refer to their terms of use for data usage guidelines.
