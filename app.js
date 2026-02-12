// Mapbox configuration loaded from config.js
// Make sure config.js exists and contains your Mapbox access token
// See config.example.js for the template

// Center on Stockholm for initial view
const STOCKHOLM_CENTER = [59.3293, 18.0686];
const INITIAL_ZOOM = 11;

const CATEGORIES = {
    'Utsatt område': {
        color: '#ffc107',
        label: 'Utsatt område',
        tooltip: 'A Vulnerable Area is a socioeconomically disadvantaged ' +
            'location where criminal influence impacts social norms and creates a ' +
            'culture of silence, causing residents to adapt their behavior to ' +
            'criminals rather than the criminals controlling the area outright.'
    },
    'Särskilt utsatt område': {
        color: '#dc3545',
        label: 'Särskilt utsatt område',
        tooltip: 'An Especially Vulnerable Area is a location in an ' +
            'acute state where parallel societal structures, religious extremism, ' +
            'or systematic threats against the legal system make it difficult or ' +
            'nearly impossible for the police to operate without special adaptation.'
    }
};

// Check for required dependencies
function checkDependencies() {
    if (typeof MAPBOX_ACCESS_TOKEN === 'undefined') {
        showError(
            'Missing Configuration',
            'Mapbox access token not found. Please copy config.example.js to config.js and add your token.'
        );
        return false;
    }
    if (typeof L === 'undefined') {
        showError('Loading Error', 'Leaflet library failed to load. Please check your internet connection.');
        return false;
    }
    if (typeof proj4 === 'undefined') {
        showError('Loading Error', 'Proj4 library failed to load. Please check your internet connection.');
        return false;
    }
    return true;
}

function showError(title, message) {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');

    const wrapper = document.getElementById('map-wrapper');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.setAttribute('role', 'alert');
    errorDiv.innerHTML = `<h3>${title}</h3><p>${message}</p>`;
    wrapper.appendChild(errorDiv);
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');
}

if (!checkDependencies()) {
    throw new Error('Missing dependencies');
}

// Initialize map centered on Sweden
const map = L.map('map').setView(STOCKHOLM_CENTER, INITIAL_ZOOM);

// Add Mapbox tiles
const mapboxUrl = 'https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/' +
    '{z}/{x}/{y}?access_token=' + MAPBOX_ACCESS_TOKEN;
const mapboxAttribution = '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> ' +
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

L.tileLayer(mapboxUrl, {
    attribution: mapboxAttribution,
    maxZoom: 22,
    tileSize: 512,
    zoomOffset: -1
}).addTo(map);

// Remove default Leaflet attribution if present
map.attributionControl.setPrefix('');

// Coordinate transformation from EPSG:3006 (Swedish) to WGS84
const epsg3006 = "+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs";
const epsg4326 = "+proj=longlat +datum=WGS84 +no_defs";
proj4.defs("EPSG:3006", epsg3006);
proj4.defs("EPSG:4326", epsg4326);

// Function to transform coordinates
function transformCoordinates(coords) {
    if (Array.isArray(coords[0])) {
        return coords.map(coord => transformCoordinates(coord));
    }
    const [x, y] = coords;
    const [lon, lat] = proj4('EPSG:3006', 'EPSG:4326', [x, y]);
    return [lat, lon];
}

// Function to get color based on category
function getCategoryColor(category) {
    const entry = CATEGORIES[category];
    return entry ? entry.color : '#ffc107';
}

// Store for vulnerable areas layer and search data
const vulnerableAreasLayer = L.featureGroup().addTo(map);
const areasIndex = [];

// Load vulnerable areas from GeoJSON
async function loadVulnerableAreas() {
    try {
        const response = await fetch('uso_2025.geojson');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const data = await response.json();

        data.features.forEach(feature => {
            const category = feature.properties.KATEGORI || 'Vulnerable Area';
            const color = getCategoryColor(category);

            // Handle both Polygon and MultiPolygon geometries
            const isMulti = feature.geometry.type === 'MultiPolygon';
            const polygonCoords = isMulti
                ? feature.geometry.coordinates
                : [feature.geometry.coordinates];

            const transformedCoords = polygonCoords.map(poly =>
                poly.map(ring => transformCoordinates(ring))
            );

            const polygon = L.polygon(transformedCoords, {
                color: color,
                fillColor: color,
                fillOpacity: 0.3,
                weight: 2
            });

            const name = feature.properties.NAMN || 'Unknown Area';
            const lokalpolisomrade = feature.properties.LOKALPOLISOMRADE || 'N/A';
            const aktualitetStart = feature.properties.AKTUALITET_START || 'N/A';

            const popupContent = `
                <div style="min-width: 200px;">
                    <h3 style="margin: 0 0 0.5rem 0; color: #333;">${name}</h3>
                    <p style="margin: 0.25rem 0; color: #666;">
                        <strong>Local Police Area:</strong> ${lokalpolisomrade}
                    </p>
                    <p style="margin: 0.25rem 0; color: #666;">
                        <strong>Category:</strong> ${category}
                    </p>
                    <p style="margin: 0.25rem 0; color: #666;">
                        <strong>Start Date:</strong> ${aktualitetStart}
                    </p>
                </div>
            `;
            polygon.bindPopup(popupContent);

            vulnerableAreasLayer.addLayer(polygon);

            // Index for search
            areasIndex.push({ name, category, polygon });
        });

        addSearch();
        hideLoading();
    } catch (error) {
        console.error('Error loading vulnerable areas:', error);
        showError(
            'Failed to Load Data',
            `Could not load the vulnerable areas data: ${error.message}. Please try refreshing the page.`
        );
    }
}

// Add search control on the map
function addSearch() {
    const container = document.createElement('div');
    container.className = 'search-container';

    const icon = document.createElement('span');
    icon.className = 'search-icon';
    icon.textContent = '\u{1F50D}';
    icon.setAttribute('aria-hidden', 'true');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'search-input';
    input.placeholder = 'Search areas...';
    input.setAttribute('aria-label', 'Search vulnerable areas by name');

    const results = document.createElement('div');
    results.className = 'search-results';
    results.setAttribute('role', 'listbox');
    results.setAttribute('aria-label', 'Search results');

    container.appendChild(icon);
    container.appendChild(input);
    container.appendChild(results);

    const mapWrapper = document.getElementById('map-wrapper');
    mapWrapper.appendChild(container);

    // Prevent map clicks when interacting with search
    L.DomEvent.disableClickPropagation(container);

    let activeHighlight = null;

    input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        results.innerHTML = '';

        if (query.length < 2) {
            results.classList.remove('visible');
            return;
        }

        const matches = areasIndex.filter(a =>
            a.name.toLowerCase().includes(query)
        );

        if (matches.length === 0) {
            results.classList.remove('visible');
            return;
        }

        matches.forEach(match => {
            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.setAttribute('role', 'option');
            item.setAttribute('tabindex', '0');
            item.innerHTML = `
                <div class="result-name">${match.name}</div>
                <div class="result-category">${match.category}</div>
            `;

            const selectResult = () => {
                if (activeHighlight) {
                    activeHighlight.setStyle({
                        weight: 2,
                        fillOpacity: 0.3
                    });
                }

                map.fitBounds(match.polygon.getBounds(), { maxZoom: 14 });
                match.polygon.openPopup();
                match.polygon.setStyle({
                    weight: 4,
                    fillOpacity: 0.5
                });
                activeHighlight = match.polygon;

                results.classList.remove('visible');
                input.value = match.name;
            };

            item.addEventListener('click', selectResult);
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') selectResult();
            });

            results.appendChild(item);
        });

        results.classList.add('visible');
    });

    // Close results when clicking outside
    document.addEventListener('click', (e) => {
        if (!container.contains(e.target)) {
            results.classList.remove('visible');
        }
    });

    // Close results on Escape
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            results.classList.remove('visible');
            input.blur();
        }
    });
}

// Add legend to header
function addLegend() {
    const legendDiv = document.getElementById('legend');

    const entries = Object.entries(CATEGORIES);
    legendDiv.innerHTML = entries.map(([key, cat]) => {
        const isStriped = key === 'Särskilt utsatt område';
        return `
            <div class="legend-item">
                <div class="legend-color${isStriped ? ' legend-color--striped' : ''}"
                     style="background-color: ${cat.color};"></div>
                <span>${cat.label}</span>
                <span class="info-icon"
                      tabindex="0"
                      role="button"
                      aria-label="More info about ${cat.label}"
                      data-tooltip="${cat.tooltip}">&#8505;&#65039;</span>
            </div>
        `;
    }).join('');
}

// Initialize
addLegend();
loadVulnerableAreas();
