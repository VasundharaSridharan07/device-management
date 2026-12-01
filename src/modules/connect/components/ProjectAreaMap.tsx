import {
  latLngBounds,
  map as createMap,
  polygon,
  tileLayer,
  type Map as LeafletMap,
  type Polygon,
} from 'leaflet';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

const SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

export type ProjectAreaMapHandle = {
  fit: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
};

type ProjectAreaMapProps = {
  editing: boolean;
  positions: [number, number][];
};

function infoColor(): string {
  const probe = document.createElement('span');
  probe.style.color = 'var(--modus-wc-color-highlight-blue)';
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value || '#0e9aab';
}

export const ProjectAreaMap = forwardRef<ProjectAreaMapHandle, ProjectAreaMapProps>(
  function ProjectAreaMap({ editing, positions }, ref) {
    const hostRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<LeafletMap | null>(null);
    const shapeRef = useRef<Polygon | null>(null);

    useEffect(() => {
      const host = hostRef.current;
      if (!host || positions.length < 3) {
        return;
      }

      const map = createMap(host, {
        attributionControl: false,
        zoomControl: false,
      });
      tileLayer(SATELLITE_TILES, { maxZoom: 19 }).addTo(map);
      const color = infoColor();
      const shape = polygon(positions, {
        color,
        fillColor: color,
        fillOpacity: 0.62,
        weight: 1,
      }).addTo(map);
      map.fitBounds(latLngBounds(positions), { padding: [28, 28] });
      mapRef.current = map;
      shapeRef.current = shape;
      const frame = window.requestAnimationFrame(() => {
        map.invalidateSize();
        map.fitBounds(latLngBounds(positions), { padding: [28, 28] });
      });

      return () => {
        window.cancelAnimationFrame(frame);
        map.remove();
        mapRef.current = null;
        shapeRef.current = null;
      };
    }, [positions]);

    useEffect(() => {
      const shape = shapeRef.current;
      if (!shape) {
        return;
      }

      const color = infoColor();
      shape.setStyle({
        color,
        fillColor: color,
        fillOpacity: editing ? 0.75 : 0.62,
        weight: editing ? 3 : 1,
      });
    }, [editing]);

    useImperativeHandle(
      ref,
      () => ({
        fit: () => {
          const map = mapRef.current;
          if (!map || positions.length < 3) {
            return;
          }

          map.fitBounds(latLngBounds(positions), { padding: [28, 28] });
        },
        zoomIn: () => mapRef.current?.zoomIn(),
        zoomOut: () => mapRef.current?.zoomOut(),
      }),
      [positions],
    );

    return <div ref={hostRef} aria-label="Project area" className="project-area-map" />;
  },
);
