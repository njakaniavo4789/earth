import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MADAGASCAR_CENTER = [-18.8, 46.8];
const DEFAULT_ZOOM = 6;
const TIGHT_BOUNDS = L.latLngBounds(
  L.latLng(-26.5, 42.0),
  L.latLng(-11.0, 52.0)
);

const REGIONS_DATA = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Antsiranana', capital: 'Antsiranana', population: '1,3 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [49.2, -11.5], [49.4, -12.3], [49.8, -12.8], [50.2, -13.2], [50.5, -13.5],
          [50.3, -14.0], [49.8, -14.5], [49.2, -14.8], [48.5, -14.8], [48.0, -14.5],
          [48.2, -13.8], [48.8, -12.5], [49.2, -11.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Mahajanga', capital: 'Mahajanga', population: '2,5 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.5, -14.5], [48.0, -14.5], [48.5, -14.8], [48.8, -15.5], [48.5, -16.5],
          [47.8, -17.2], [47.0, -17.5], [46.2, -17.0], [46.5, -16.0], [47.0, -15.0], [47.5, -14.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Toamasina', capital: 'Toamasina', population: '3,5 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [48.8, -12.5], [49.2, -12.8], [49.5, -14.0], [49.2, -15.5], [49.0, -16.5],
          [48.5, -17.0], [48.0, -17.5], [47.5, -17.5], [47.2, -16.5], [47.8, -15.0],
          [48.5, -13.5], [48.8, -12.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Antananarivo', capital: 'Antananarivo', population: '6,2 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.2, -16.5], [47.5, -17.5], [47.0, -18.5], [46.3, -19.0], [45.5, -19.0],
          [44.8, -18.5], [45.0, -17.5], [45.5, -16.5], [46.5, -16.0], [47.2, -16.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Fianarantsoa', capital: 'Fianarantsoa', population: '4,0 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [44.8, -18.5], [45.0, -19.5], [45.2, -20.5], [45.5, -21.5], [46.0, -22.5],
          [46.5, -23.0], [46.8, -23.5], [46.5, -24.0], [46.0, -24.0], [45.5, -23.5],
          [45.0, -22.5], [44.8, -21.5], [44.5, -20.0], [44.8, -18.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Toliara', capital: 'Toliara', population: '2,4 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [43.5, -20.5], [44.5, -20.0], [44.8, -21.5], [45.0, -22.5], [45.5, -23.5],
          [46.0, -24.0], [46.0, -24.5], [45.2, -25.0], [44.0, -25.0], [43.0, -24.5],
          [42.5, -24.0], [43.0, -22.5], [43.5, -20.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Analamanga', capital: 'Antananarivo', population: '3,5 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.8, -17.5], [47.2, -17.8], [47.5, -18.2], [47.3, -18.8], [46.8, -19.0],
          [46.3, -18.8], [46.5, -18.2], [46.8, -17.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Vakinankaratra', capital: 'Antsirabe', population: '2,0 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.3, -18.8], [46.8, -19.0], [47.0, -19.5], [46.8, -20.2], [46.3, -20.5],
          [45.8, -20.2], [45.5, -19.5], [45.8, -18.8], [46.3, -18.8]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Itasy', capital: 'Miarinarivo', population: '0,9 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [45.8, -18.8], [46.3, -18.8], [46.5, -19.2], [46.3, -19.8], [45.8, -19.5],
          [45.5, -19.0], [45.8, -18.8]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Bongolava', capital: 'Tsiroanomandidy', population: '0,7 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [45.5, -19.0], [45.8, -19.5], [45.8, -20.2], [45.2, -20.5], [44.8, -20.0],
          [44.5, -19.5], [45.0, -19.0], [45.5, -19.0]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Sofia', capital: 'Antsohihy', population: '1,2 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [49.2, -14.0], [49.5, -14.5], [49.8, -15.2], [49.5, -16.0], [49.2, -16.5],
          [48.8, -16.2], [48.5, -15.5], [48.8, -14.5], [49.2, -14.0]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Boeny', capital: 'Mahajanga', population: '0,9 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.8, -15.5], [48.2, -16.0], [48.5, -16.5], [48.2, -17.0], [47.5, -17.2],
          [47.0, -16.5], [47.5, -15.8], [47.8, -15.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Betsiboka', capital: 'Maevatanana', population: '0,4 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.0, -16.5], [47.5, -17.2], [47.3, -17.8], [46.8, -17.5], [46.5, -17.0],
          [46.8, -16.5], [47.0, -16.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Alaotra Mangoro', capital: 'Ambatondrazaka', population: '1,0 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [48.8, -16.5], [49.2, -17.0], [49.0, -18.0], [48.5, -18.2], [48.0, -17.5],
          [48.2, -16.8], [48.8, -16.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Atsinanana', capital: 'Toamasina', population: '1,3 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [48.5, -17.0], [48.8, -17.8], [49.0, -18.5], [48.5, -19.0], [48.0, -18.5],
          [47.8, -17.8], [48.2, -17.2], [48.5, -17.0]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Analanjirofo', capital: 'Fenoarivo Atsinanana', population: '0,9 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [49.5, -14.5], [50.0, -15.0], [50.2, -16.0], [49.8, -17.0], [49.5, -16.5],
          [49.2, -15.5], [49.5, -14.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: "Amoron'i Mania", capital: 'Ambatolampy', population: '0,7 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.8, -20.2], [47.0, -21.0], [46.8, -21.8], [46.3, -21.5], [46.0, -20.8],
          [46.3, -20.2], [46.8, -20.2]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Haute Matsiatra', capital: 'Fianarantsoa', population: '1,2 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.5, -21.0], [47.0, -21.8], [47.2, -22.5], [46.8, -23.0], [46.3, -22.8],
          [45.8, -22.2], [46.0, -21.5], [46.5, -21.0]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Vatovavy Fitovinany', capital: 'Manakara', population: '1,3 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.2, -21.5], [47.8, -22.2], [48.0, -23.0], [47.5, -23.5], [46.8, -23.5],
          [46.3, -23.0], [46.5, -22.2], [47.0, -21.5], [47.2, -21.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Fitovinany', capital: 'Mananjary', population: '1,0 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [47.5, -21.0], [48.0, -21.5], [48.2, -22.2], [47.8, -22.8], [47.2, -22.5],
          [47.0, -22.0], [47.2, -21.2], [47.5, -21.0]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Atsimo-Atsinanana', capital: 'Farafangana', population: '0,9 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.8, -23.5], [47.2, -24.0], [47.5, -24.5], [47.2, -25.0], [46.5, -24.8],
          [46.0, -24.5], [46.2, -23.8], [46.8, -23.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Androy', capital: 'Ambovombe', population: '0,8 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [45.2, -24.5], [45.8, -25.0], [46.0, -25.5], [45.8, -26.0], [45.2, -25.8],
          [44.8, -25.2], [45.0, -24.8], [45.2, -24.5]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Anosy', capital: 'Fort Dauphin', population: '0,7 M' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [46.0, -24.5], [46.5, -24.8], [46.8, -25.5], [46.5, -26.0], [45.8, -25.5],
          [45.5, -25.0], [45.8, -24.5], [46.0, -24.5]
        ]]
      }
    }
  ]
};

const getRegionStyle = (isHovered = false) => ({
  color: isHovered ? '#f5d9a0' : '#c9a050',
  weight: isHovered ? 3 : 1.5,
  opacity: 1,
  fillColor: isHovered ? 'rgba(255, 200, 100, 0.25)' : 'rgba(80, 140, 100, 0.12)',
  fillOpacity: 1
});

const MadagascarMap = ({ isActive, onBack }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const regionLayerRef = useRef(null);

  useEffect(() => {
    if (isActive && !mapInstanceRef.current) {
      const map = L.map('madagascar-map', {
        center: MADAGASCAR_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true,
        attributionControl: true,
        maxBounds: TIGHT_BOUNDS,
        maxBoundsViscosity: 1.0,
        minZoom: 4,
        maxZoom: 12,
        doubleClickZoom: false
      });

      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '© Esri',
        maxZoom: 19,
        noWrap: true
      }).addTo(map);

      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        noWrap: true,
        pane: 'overlayPane',
        opacity: 0.5
      }).addTo(map);

      const geoJsonLayer = L.geoJSON(REGIONS_DATA, {
        style: () => getRegionStyle(false),
        onEachFeature: (feature, layer) => {
          const { name, capital, population } = feature.properties;
          layer.bindPopup(`
            <div style="text-align: center; min-width: 180px;">
              <strong style="font-size: 1.3em; color: #f5e7d9;">${name}</strong>
              <p style="margin-top: 8px; font-size: 0.95em; opacity: 0.85;">
                <span style="color: #c9a050;">Capitale:</span> ${capital}<br>
                <span style="color: #c9a050;">Population:</span> ${population}
              </p>
            </div>
          `, { className: 'region-popup' });

          layer.on({
            mouseover: (e) => {
              e.target.setStyle(getRegionStyle(true));
              e.target.bringToFront();
            },
            mouseout: () => {
              geoJsonLayer.setStyle(getRegionStyle(false));
            }
          });
        }
      }).addTo(map);

      regionLayerRef.current = geoJsonLayer;
      mapInstanceRef.current = map;
      mapRef.current = document.getElementById('madagascar-map');
    }

    return () => {
      if (mapInstanceRef.current && !isActive) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        regionLayerRef.current = null;
      }
    };
  }, [isActive]);

  useEffect(() => {
    if (mapInstanceRef.current) {
      if (isActive) {
        mapInstanceRef.current.invalidateSize();
      }
    }
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div
      className={`fixed inset-0 z-30 transition-all duration-1000 ${
        isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="ocean-overlay" />
      <div className="water-effects" />
      
      <div className="title-overlay">
        <h1 className="font-cormorant text-white/95 text-[clamp(1.8rem,4vw,2.8rem)] font-light tracking-[0.35em] uppercase">
          Madagascar
        </h1>
        <span className="text-[#c8aa78]/80 text-xs tracking-[0.5em]">Île Rouge · Océan Indien</span>
      </div>

      <div
        id="madagascar-map"
        className="w-full h-full"
        style={{ background: 'transparent' }}
      />

      <div className="status-bar">
        <i className="fas fa-layer-group" /> 22 Régions · Vue satellite
      </div>
    </div>
  );
};

export default MadagascarMap;