"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CircleMarker,
  GeoJSON as GeoJSONLayer,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import type { LeafletMouseEvent } from "leaflet";
import L from "leaflet";
import type { ClusterFeature as SuperclusterClusterFeature, Options as SuperclusterOptions, PointFeature as SuperclusterPointFeature } from "supercluster";
import useSupercluster from "use-supercluster";

import { distanceToPlaceKm } from "@/lib/geo/spatial";
import type {
  ExploreRouteCollection,
  PlaceCollection,
  PlaceFeature,
  PlaceProps,
} from "@/lib/geo/types";

type Coordinates = { lat: number; lng: number };
type KindCounts = Record<PlaceProps["kind"], number>;
type ClusterSummary = { kindCounts: KindCounts };
type ClusterFeature = SuperclusterClusterFeature<ClusterSummary>;
type PointFeature = SuperclusterPointFeature<PlaceProps>;
type ClusterOrPoint = ClusterFeature | PointFeature;

const PLACE_KINDS: PlaceProps["kind"][] = [
  "STATION",
  "MERCHANT",
  "HOMESTAY",
  "RIDE",
  "OPPORTUNITY",
  "DRIVER",
  "PRODUCT",
  "FOOD",
  "TRAVEL",
];

const KIND_COLOR: Record<PlaceProps["kind"], string> = {
  STATION: "#b7ff3c",
  MERCHANT: "#fb923c",
  PRODUCT: "#fb923c",
  HOMESTAY: "#c084fc",
  RIDE: "#4ade80",
  DRIVER: "#22c55e",
  OPPORTUNITY: "#60a5fa",
  FOOD: "#fb923c",
  TRAVEL: "#2dd4bf",
};

const KIND_LABEL: Record<PlaceProps["kind"], string> = {
  STATION: "Stesen",
  MERCHANT: "Peniaga",
  HOMESTAY: "Penginapan",
  RIDE: "Perjalanan",
  OPPORTUNITY: "Peluang",
  DRIVER: "Pemandu",
  PRODUCT: "Produk",
  FOOD: "Makanan",
  TRAVEL: "Tempat",
};

const clusterOptions = {
  radius: 64,
  maxZoom: 16,
  minPoints: 2,
  map: (properties: PlaceProps): ClusterSummary => ({
    kindCounts: createKindCounts(properties.kind),
  }),
  reduce: (accumulated: ClusterSummary, properties: Readonly<ClusterSummary>) => {
    for (const kind of PLACE_KINDS) {
      accumulated.kindCounts[kind] += properties.kindCounts[kind];
    }
  },
} satisfies SuperclusterOptions<PlaceProps, ClusterSummary>;

const currency = new Intl.NumberFormat("ms-MY", {
  style: "currency",
  currency: "MYR",
  maximumFractionDigits: 0,
});

function createKindCounts(kind: PlaceProps["kind"]): KindCounts {
  return {
    STATION: Number(kind === "STATION"),
    MERCHANT: Number(kind === "MERCHANT"),
    HOMESTAY: Number(kind === "HOMESTAY"),
    RIDE: Number(kind === "RIDE"),
    OPPORTUNITY: Number(kind === "OPPORTUNITY"),
    DRIVER: Number(kind === "DRIVER"),
    PRODUCT: Number(kind === "PRODUCT"),
    FOOD: Number(kind === "FOOD"),
    TRAVEL: Number(kind === "TRAVEL"),
  };
}

function kindSummary(counts: KindCounts): string {
  return PLACE_KINDS
    .filter((kind) => counts[kind] > 0)
    .map((kind) => `${counts[kind]} ${KIND_LABEL[kind].toLowerCase()}`)
    .join(" · ");
}

function isPointFeature(feature: ClusterOrPoint): feature is PointFeature {
  return !("cluster" in feature.properties);
}

function ago(iso: string | null): string | null {
  if (!iso) return null;
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return null;
  const days = Math.floor((Date.now() - timestamp) / 864e5);
  if (days <= 0) return "Disemak hari ini";
  if (days === 1) return "Disemak semalam";
  return `Disemak ${days} hari lalu`;
}

function distanceLabel(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

function pointIcon(kind: PlaceProps["kind"]): L.DivIcon {
  return L.divIcon({
    html: `<span style="background:${KIND_COLOR[kind]};width:14px;height:14px;border-radius:999px;border:2px solid white;box-shadow:0 1px 8px rgba(0,0,0,.6);display:block"></span>`,
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function clusterIcon(count: number): L.DivIcon {
  const size = count < 10 ? 38 : count < 50 ? 46 : 54;
  return L.divIcon({
    html: `<span style="background:rgba(16,19,16,.94);color:#b7ff3c;border-radius:999px;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #b7ff3c;box-shadow:0 4px 16px rgba(0,0,0,.45)">${count}</span>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function popupLink(properties: PlaceProps): { href: string; target?: string; rel?: string } {
  const external = !properties.href.startsWith("/");
  return {
    href: properties.href,
    ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}),
  };
}

function PlacePopupMarkup({
  feature,
  focus,
}: {
  feature: PlaceFeature;
  focus: Coordinates | null;
}) {
  const properties = feature.properties;
  const distanceKm = focus ? distanceToPlaceKm(focus, feature) : null;

  return (
    <div className="explore-map-popup-content">
      <p className="explore-map-popup-kind" style={{ color: KIND_COLOR[properties.kind] }}>
        {KIND_LABEL[properties.kind]}
      </p>
      <strong className="explore-map-popup-title">{properties.name}</strong>
      {properties.state && <p className="explore-map-popup-meta">{properties.state}</p>}
      {properties.priceMyr != null && (
        <p className="explore-map-popup-price">{currency.format(properties.priceMyr)}</p>
      )}
      {distanceKm != null && (
        <p className="explore-map-popup-meta">{distanceLabel(distanceKm)} dari titik fokus</p>
      )}
      {properties.verified && (
        <p className="explore-map-popup-meta explore-map-popup-verified">
          ✓ {ago(properties.lastVerifiedAt) ?? "Disahkan"}
        </p>
      )}
      <a className="explore-map-popup-link" {...popupLink(properties)}>
        Lihat butiran
      </a>
    </div>
  );
}

function createPopupContent(feature: PlaceFeature, focus: Coordinates | null): HTMLElement {
  const properties = feature.properties;
  const container = document.createElement("div");
  container.className = "explore-map-popup-content";

  const kind = document.createElement("p");
  kind.className = "explore-map-popup-kind";
  kind.style.color = KIND_COLOR[properties.kind];
  kind.textContent = KIND_LABEL[properties.kind];
  container.append(kind);

  const name = document.createElement("strong");
  name.className = "explore-map-popup-title";
  name.textContent = properties.name;
  container.append(name);

  if (properties.state) {
    const state = document.createElement("p");
    state.className = "explore-map-popup-meta";
    state.textContent = properties.state;
    container.append(state);
  }

  if (properties.priceMyr != null) {
    const price = document.createElement("p");
    price.className = "explore-map-popup-price";
    price.textContent = currency.format(properties.priceMyr);
    container.append(price);
  }

  const distanceKm = focus ? distanceToPlaceKm(focus, feature) : null;
  if (distanceKm != null) {
    const distanceText = document.createElement("p");
    distanceText.className = "explore-map-popup-meta";
    distanceText.textContent = `${distanceLabel(distanceKm)} dari titik fokus`;
    container.append(distanceText);
  }

  if (properties.verified) {
    const verified = document.createElement("p");
    verified.className = "explore-map-popup-meta explore-map-popup-verified";
    verified.textContent = `✓ ${ago(properties.lastVerifiedAt) ?? "Disahkan"}`;
    container.append(verified);
  }

  const link = document.createElement("a");
  link.className = "explore-map-popup-link";
  link.textContent = "Lihat butiran";
  Object.assign(link, popupLink(properties));
  container.append(link);

  return container;
}

function createPointProgram(
  gl: WebGL2RenderingContext,
): { program: WebGLProgram } | { error: string } {
  const vertexShader = gl.createShader(gl.VERTEX_SHADER);
  if (!vertexShader) return { error: "Tidak dapat menyediakan shader titik WebGL2." };
  gl.shaderSource(
    vertexShader,
    `#version 300 es
    in vec2 a_position;
    in vec3 a_color;
    uniform vec2 u_resolution;
    uniform float u_pixel_ratio;
    out vec3 v_color;
    void main() {
      vec2 normalized = a_position / u_resolution;
      gl_Position = vec4(normalized.x * 2.0 - 1.0, 1.0 - normalized.y * 2.0, 0.0, 1.0);
      gl_PointSize = 14.0 * u_pixel_ratio;
      v_color = a_color;
    }`,
  );
  gl.compileShader(vertexShader);
  if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(vertexShader) || "Shader titik WebGL2 tidak dapat dikompil.";
    gl.deleteShader(vertexShader);
    return { error };
  }

  const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
  if (!fragmentShader) {
    gl.deleteShader(vertexShader);
    return { error: "Tidak dapat menyediakan shader warna WebGL2." };
  }
  gl.shaderSource(
    fragmentShader,
    `#version 300 es
    precision mediump float;
    in vec3 v_color;
    out vec4 out_color;
    void main() {
      float radius = length(gl_PointCoord - vec2(0.5));
      float alpha = 1.0 - smoothstep(0.43, 0.5, radius);
      float fill = 1.0 - smoothstep(0.29, 0.36, radius);
      vec3 color = mix(vec3(0.96), v_color, fill);
      out_color = vec4(color, alpha);
    }`,
  );
  gl.compileShader(fragmentShader);
  if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(fragmentShader) || "Shader warna WebGL2 tidak dapat dikompil.";
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return { error };
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return { error: "Tidak dapat menyediakan program WebGL2." };
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program) || "Program titik WebGL2 tidak dapat dipaut.";
    gl.deleteProgram(program);
    return { error };
  }
  return { program };
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function WebGLPointLayer({
  points,
  focus,
  onUnavailable,
}: {
  points: PlaceFeature[];
  focus: Coordinates | null;
  onUnavailable: (message: string | null) => void;
}) {
  const map = useMap();
  const pointsRef = useRef(points);
  const focusRef = useRef(focus);
  const onUnavailableRef = useRef(onUnavailable);
  const drawRef = useRef<(() => void) | null>(null);
  pointsRef.current = points;
  focusRef.current = focus;
  onUnavailableRef.current = onUnavailable;

  useEffect(() => {
    const pane = map.createPane("exploreWebGL");
    pane.style.zIndex = "450";
    pane.style.pointerEvents = "none";

    const canvas = document.createElement("canvas");
    canvas.className = "explore-webgl-canvas";
    canvas.setAttribute("aria-hidden", "true");
    pane.appendChild(canvas);

    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    let program: WebGLProgram | null = null;
    let positionBuffer: WebGLBuffer | null = null;
    let colorBuffer: WebGLBuffer | null = null;
    let frame = 0;
    let scheduleDraw = () => {};
    let handleClick = (_event: LeafletMouseEvent) => {};
    let handleMove = (_event: LeafletMouseEvent) => {};
    let handleContextLost = (_event: Event) => {};

    const cleanup = () => {
      map.off("move zoom resize", scheduleDraw);
      map.off("click", handleClick);
      map.off("mousemove", handleMove);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      if (frame) window.cancelAnimationFrame(frame);
      if (gl) {
        if (positionBuffer) gl.deleteBuffer(positionBuffer);
        if (colorBuffer) gl.deleteBuffer(colorBuffer);
        if (program) gl.deleteProgram(program);
      }
      canvas.remove();
      drawRef.current = null;
    };

    if (!gl) {
      onUnavailableRef.current("WebGL2 tidak tersedia pada peranti ini. Peta menggunakan penanda Leaflet.");
      return cleanup;
    }

    const programResult = createPointProgram(gl);
    if ("error" in programResult) {
      onUnavailableRef.current(`${programResult.error} Peta menggunakan penanda Leaflet.`);
      return cleanup;
    }
    program = programResult.program;
    positionBuffer = gl.createBuffer();
    colorBuffer = gl.createBuffer();
    if (!positionBuffer || !colorBuffer) {
      onUnavailableRef.current("WebGL2 tidak dapat menyediakan penimbal titik. Peta menggunakan penanda Leaflet.");
      return cleanup;
    }

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const colorLocation = gl.getAttribLocation(program, "a_color");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const pixelRatioLocation = gl.getUniformLocation(program, "u_pixel_ratio");
    if (
      positionLocation < 0 ||
      colorLocation < 0 ||
      resolutionLocation === null ||
      pixelRatioLocation === null
    ) {
      onUnavailableRef.current("Konfigurasi shader WebGL2 tidak lengkap. Peta menggunakan penanda Leaflet.");
      return cleanup;
    }

    const draw = () => {
      const size = map.getSize();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(size.x * pixelRatio);
      const height = Math.round(size.y * pixelRatio);
      if (!width || !height) return;

      pane.style.width = `${size.x}px`;
      pane.style.height = `${size.y}px`;
      canvas.style.width = `${size.x}px`;
      canvas.style.height = `${size.y}px`;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const visiblePoints = pointsRef.current;
      if (!visiblePoints.length) return;

      const positions = new Float32Array(visiblePoints.length * 2);
      const colors = new Float32Array(visiblePoints.length * 3);
      const mapContainer = map.getContainer();
      const mapRect = mapContainer.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const offsetX = mapRect.left + mapContainer.clientLeft - canvasRect.left;
      const offsetY = mapRect.top + mapContainer.clientTop - canvasRect.top;
      visiblePoints.forEach((feature, index) => {
        const [lng, lat] = feature.geometry.coordinates;
        const point = map.latLngToContainerPoint([lat, lng]);
        const color = hexToRgb(KIND_COLOR[feature.properties.kind]);
        positions[index * 2] = point.x + offsetX;
        positions[index * 2 + 1] = point.y + offsetY;
        colors[index * 3] = color[0];
        colors[index * 3 + 1] = color[1];
        colors[index * 3 + 2] = color[2];
      });

      gl.useProgram(program);
      gl.uniform2f(resolutionLocation, size.x, size.y);
      gl.uniform1f(pixelRatioLocation, pixelRatio);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(colorLocation);
      gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, visiblePoints.length);
    };

    scheduleDraw = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
    };

    const findPoint = (event: LeafletMouseEvent): PlaceFeature | null => {
      const click = map.latLngToContainerPoint(event.latlng);
      let nearest: PlaceFeature | null = null;
      let nearestDistance = 13 * 13;
      for (const feature of pointsRef.current) {
        const [lng, lat] = feature.geometry.coordinates;
        const point = map.latLngToContainerPoint([lat, lng]);
        const dx = click.x - point.x;
        const dy = click.y - point.y;
        const distance = dx * dx + dy * dy;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = feature;
        }
      }
      return nearest;
    };

    handleClick = (event: LeafletMouseEvent) => {
      const feature = findPoint(event);
      if (!feature) return;
      const [lng, lat] = feature.geometry.coordinates;
      const popup = L.popup({ maxWidth: 280, offset: [0, -8] })
        .setLatLng([lat, lng])
        .setContent(createPopupContent(feature, focusRef.current));
      map.openPopup(popup);
    };

    handleMove = (event: LeafletMouseEvent) => {
      map.getContainer().style.cursor = findPoint(event) ? "pointer" : "";
    };

    handleContextLost = (event: Event) => {
      event.preventDefault();
      onUnavailableRef.current("Sesi WebGL2 terhenti. Peta menggunakan penanda Leaflet.");
    };

    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    map.on("move zoom resize", scheduleDraw);
    map.on("click", handleClick);
    map.on("mousemove", handleMove);
    drawRef.current = draw;
    onUnavailableRef.current(null);
    draw();

    return cleanup;
  }, [map]);

  useEffect(() => {
    drawRef.current?.();
  }, [points]);

  return null;
}

function BoundsTracker({
  onChange,
}: {
  onChange: (bounds: [number, number, number, number], zoom: number) => void;
}) {
  const map = useMap();
  const onChangeRef = useRef(onChange);
  const lastRef = useRef("");
  onChangeRef.current = onChange;

  useEffect(() => {
    const emit = () => {
      const bounds = map.getBounds();
      const zoom = map.getZoom();
      const next: [number, number, number, number] = [
        Number(bounds.getWest().toFixed(5)),
        Number(bounds.getSouth().toFixed(5)),
        Number(bounds.getEast().toFixed(5)),
        Number(bounds.getNorth().toFixed(5)),
      ];
      const key = `${next.join(",")}|${zoom}`;
      if (key === lastRef.current) return;
      lastRef.current = key;
      onChangeRef.current(next, zoom);
    };

    emit();
    map.on("moveend", emit);
    map.on("zoomend", emit);
    return () => {
      map.off("moveend", emit);
      map.off("zoomend", emit);
    };
  }, [map]);

  return null;
}

function fitVisibleData(
  map: L.Map,
  collection: PlaceCollection,
  routes: ExploreRouteCollection,
  radiusArea: GeoJSON.Feature<GeoJSON.Polygon> | null,
) {
  const bounds = L.latLngBounds([]);
  if (collection.features.length) bounds.extend(L.geoJSON(collection).getBounds());
  if (routes.features.length) bounds.extend(L.geoJSON(routes).getBounds());
  if (radiusArea) bounds.extend(L.geoJSON(radiusArea).getBounds());
  if (!bounds.isValid()) return;

  if (bounds.getSouthWest().equals(bounds.getNorthEast())) {
    map.flyTo(bounds.getCenter(), 12, { animate: true });
    return;
  }
  map.fitBounds(bounds.pad(0.15), { maxZoom: radiusArea ? 12 : 10, animate: true });
}

function MapViewport({
  collection,
  routes,
  focus,
  radiusArea,
  fitRequest,
}: {
  collection: PlaceCollection;
  routes: ExploreRouteCollection;
  focus: Coordinates | null;
  radiusArea: GeoJSON.Feature<GeoJSON.Polygon> | null;
  fitRequest: number;
}) {
  const map = useMap();
  const previousCollection = useRef<PlaceCollection | null>(null);
  const previousRoutes = useRef<ExploreRouteCollection | null>(null);
  const previousFocus = useRef<string | null>(null);
  const previousFitRequest = useRef(fitRequest);

  useEffect(() => {
    const focusKey = focus ? `${focus.lat},${focus.lng}` : null;
    const focusChanged = focusKey !== previousFocus.current;
    const collectionChanged = collection !== previousCollection.current;
    const routesChanged = routes !== previousRoutes.current;
    const fitRequested = fitRequest !== previousFitRequest.current;
    previousFocus.current = focusKey;
    previousCollection.current = collection;
    previousRoutes.current = routes;
    previousFitRequest.current = fitRequest;

    if (focus && (focusChanged || fitRequested)) {
      map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 11), {
        animate: true,
        duration: 0.8,
      });
      return;
    }

    if (fitRequested || (!focus && (collectionChanged || routesChanged))) {
      fitVisibleData(map, collection, routes, radiusArea);
    }
  }, [collection, focus, fitRequest, map, radiusArea, routes]);

  return null;
}

function ClusterLayer({
  collection,
  focus,
  onWebGLIssue,
}: {
  collection: PlaceCollection;
  focus: Coordinates | null;
  onWebGLIssue: (message: string | null) => void;
}) {
  const map = useMap();
  const [bounds, setBounds] = useState<[number, number, number, number] | undefined>();
  const [zoom, setZoom] = useState(7);
  const [webglIssue, setWebglIssue] = useState<string | null>(null);
  const { clusters, supercluster } = useSupercluster<PlaceProps, ClusterSummary>({
    points: collection.features,
    bounds,
    zoom,
    options: clusterOptions,
  });
  const points = clusters.filter(isPointFeature);

  const handleBoundsChange = useCallback(
    (nextBounds: [number, number, number, number], nextZoom: number) => {
      setBounds((previous) =>
        previous?.every((coordinate, index) => coordinate === nextBounds[index])
          ? previous
          : nextBounds,
      );
      setZoom((previous) => (previous === nextZoom ? previous : nextZoom));
    },
    [],
  );
  const handleWebGLIssue = useCallback((message: string | null) => {
    setWebglIssue(message);
    onWebGLIssue(message);
  }, [onWebGLIssue]);

  return (
    <>
      <BoundsTracker onChange={handleBoundsChange} />
      <WebGLPointLayer points={points} focus={focus} onUnavailable={handleWebGLIssue} />
      {webglIssue &&
        points.map((feature) => {
          const [lng, lat] = feature.geometry.coordinates;
          return (
            <Marker
              key={feature.properties.id}
              position={[lat, lng]}
              icon={pointIcon(feature.properties.kind)}
              title={feature.properties.name}
            >
              <Popup>
                <PlacePopupMarkup feature={feature} focus={focus} />
              </Popup>
            </Marker>
          );
        })}
      {clusters.map((cluster) => {
        const [lng, lat] = cluster.geometry.coordinates;
        const properties = cluster.properties;
        if (!("cluster" in properties)) return null;

        const leaves = supercluster?.getLeaves(properties.cluster_id, 8) ?? [];
        const expansionZoom =
          supercluster?.getClusterExpansionZoom(properties.cluster_id) ?? Math.min(zoom + 2, 16);
        return (
          <Marker
            key={`cluster-${properties.cluster_id}`}
            position={[lat, lng]}
            icon={clusterIcon(properties.point_count)}
            title={`${properties.point_count} lokasi berdekatan`}
          >
            <Tooltip direction="top" offset={[0, -16]} opacity={1}>
              {kindSummary(properties.kindCounts) || `${properties.point_count} lokasi`}
            </Tooltip>
            <Popup autoPan={false}>
              <div className="explore-map-popup-content">
                <strong className="explore-map-popup-title">
                  {properties.point_count} lokasi berdekatan
                </strong>
                <p className="explore-map-popup-meta">{kindSummary(properties.kindCounts)}</p>
                <ul className="explore-map-cluster-list">
                  {leaves.map((feature) => (
                    <li key={feature.properties.id}>
                      <a {...popupLink(feature.properties)}>{feature.properties.name}</a>
                      <span>{KIND_LABEL[feature.properties.kind]}</span>
                    </li>
                  ))}
                </ul>
                {properties.point_count > leaves.length && (
                  <p className="explore-map-popup-meta">
                    + {properties.point_count - leaves.length} lokasi lain
                  </p>
                )}
                <button
                  type="button"
                  className="explore-map-popup-link"
                  onClick={() =>
                    map.setView([lat, lng], Math.min(expansionZoom, 18), { animate: true })
                  }
                >
                  Zum ke kawasan
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export default function ClusteredMapClient({
  collection,
  routes,
  focus,
  focusLabel,
  radiusArea,
  fitRequest,
  onTileError,
  onWebGLIssue,
}: {
  collection: PlaceCollection;
  routes: ExploreRouteCollection;
  focus: Coordinates | null;
  focusLabel: string;
  radiusArea: GeoJSON.Feature<GeoJSON.Polygon> | null;
  fitRequest: number;
  onTileError: () => void;
  onWebGLIssue: (message: string | null) => void;
}) {
  const center: [number, number] = [5.2, 102.9];

  return (
    <MapContainer
      center={center}
      zoom={7}
      scrollWheelZoom={false}
      className="explore-map h-[min(60dvh,420px)] min-h-[300px] w-full rounded-2xl border border-border"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        eventHandlers={{ tileerror: onTileError }}
      />
      {radiusArea && (
        <GeoJSONLayer
          data={radiusArea}
          interactive={false}
          style={{ color: "#b7ff3c", fillColor: "#b7ff3c", fillOpacity: 0.08, weight: 2 }}
        />
      )}
      {routes.features.length > 0 && (
        <GeoJSONLayer
          data={routes}
          style={{ color: "#b7ff3c", opacity: 0.9, weight: 4 }}
        />
      )}
      <ClusterLayer
        collection={collection}
        focus={focus}
        onWebGLIssue={onWebGLIssue}
      />
      {focus && (
        <CircleMarker
          center={[focus.lat, focus.lng]}
          radius={7}
          pathOptions={{ color: "#050605", fillColor: "#b7ff3c", fillOpacity: 1, weight: 3 }}
        >
          <Tooltip>{focusLabel}</Tooltip>
        </CircleMarker>
      )}
      <MapViewport
        collection={collection}
        routes={routes}
        focus={focus}
        radiusArea={radiusArea}
        fitRequest={fitRequest}
      />
    </MapContainer>
  );
}
