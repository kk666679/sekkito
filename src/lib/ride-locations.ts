import type { Feature, FeatureCollection, Point } from "geojson";
import { FALLBACK_STATIONS } from "@/lib/sample-data";

export type RideLocationCategory = "station" | "destination";

export type RidePresetPoint = {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  category: RideLocationCategory;
};

export type RideMapFeatureProperties = {
  id: string;
  name: string;
  state: string;
  category: RideLocationCategory;
};

export type RideMapFeature = Feature<Point, RideMapFeatureProperties>;
export type RideMapCollection = FeatureCollection<Point, RideMapFeatureProperties>;

export const STATION_PICKUP_PRESETS: RidePresetPoint[] = FALLBACK_STATIONS.flatMap((station) => {
  const { lat, lng } = station;
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    return [];
  }

  return [{
    id: station.code,
    name: `Stesen ${station.name}`,
    state: station.state,
    lat,
    lng,
    category: "station",
  }];
});

export const DESTINATION_PRESETS: RidePresetPoint[] = [
  {
    id: "kb-siti-khadijah",
    name: "Pasar Besar Siti Khadijah, Kota Bharu",
    state: "Kelantan",
    lat: 6.1300795,
    lng: 102.2392487,
    category: "destination",
  },
  {
    id: "kb-wakaf-che-yeh",
    name: "Pasar Borong Wakaf Che Yeh, Kota Bharu",
    state: "Kelantan",
    lat: 6.0874964,
    lng: 102.2371516,
    category: "destination",
  },
  {
    id: "kb-pantai-cahaya-bulan",
    name: "Pantai Cahaya Bulan, Kota Bharu",
    state: "Kelantan",
    lat: 6.193524,
    lng: 102.279373,
    category: "destination",
  },
  {
    id: "kb-istana-jahar",
    name: "Istana Jahar, Kota Bharu",
    state: "Kelantan",
    lat: 6.1315275,
    lng: 102.2371213,
    category: "destination",
  },
  {
    id: "kt-pasar-payang",
    name: "Pasar Payang, Kuala Terengganu",
    state: "Terengganu",
    lat: 5.3366415,
    lng: 103.1356931,
    category: "destination",
  },
  {
    id: "kt-pantai-batu-buruk",
    name: "Pantai Batu Buruk, Kuala Terengganu",
    state: "Terengganu",
    lat: 5.3125143,
    lng: 103.1611589,
    category: "destination",
  },
  {
    id: "kt-masjid-kristal",
    name: "Masjid Kristal, Kuala Terengganu",
    state: "Terengganu",
    lat: 5.3221122,
    lng: 103.1206818,
    category: "destination",
  },
  {
    id: "pahang-teluk-cempedak",
    name: "Teluk Cempedak, Kuantan",
    state: "Pahang",
    lat: 3.8129529,
    lng: 103.3718937,
    category: "destination",
  },
  {
    id: "pahang-pantai-cherating",
    name: "Pantai Cherating, Kuantan",
    state: "Pahang",
    lat: 4.121152,
    lng: 103.3886881,
    category: "destination",
  },
  {
    id: "pahang-sungai-lembing",
    name: "Sungai Lembing, Kuantan",
    state: "Pahang",
    lat: 3.9160548,
    lng: 103.0342962,
    category: "destination",
  },
];

export const PICKUP_PRESETS: RidePresetPoint[] = [
  ...STATION_PICKUP_PRESETS,
  ...DESTINATION_PRESETS,
];

export const RIDE_STATES = ["Kelantan", "Terengganu", "Pahang"] as const;

export const RIDE_MAP_GEOJSON: RideMapCollection = {
  type: "FeatureCollection",
  features: PICKUP_PRESETS.map((location) => ({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [location.lng, location.lat],
    },
    properties: {
      id: location.id,
      name: location.name,
      state: location.state,
      category: location.category,
    },
  })),
};

export function getRidePreset(
  points: readonly RidePresetPoint[],
  id: string,
): RidePresetPoint {
  const point = points.find((location) => location.id === id);
  if (!point) {
    throw new Error(`Missing ride demo location: ${id}`);
  }
  return point;
}

export function isRideMapCollection(value: unknown): value is RideMapCollection {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    value.type !== "FeatureCollection" ||
    !("features" in value) ||
    !Array.isArray(value.features)
  ) {
    return false;
  }

  return value.features.every((feature: unknown) => {
    if (
      typeof feature !== "object" ||
      feature === null ||
      !("type" in feature) ||
      feature.type !== "Feature" ||
      !("geometry" in feature) ||
      typeof feature.geometry !== "object" ||
      feature.geometry === null ||
      !("type" in feature.geometry) ||
      feature.geometry.type !== "Point" ||
      !("coordinates" in feature.geometry) ||
      !Array.isArray(feature.geometry.coordinates) ||
      feature.geometry.coordinates.length !== 2 ||
      !("properties" in feature) ||
      typeof feature.properties !== "object" ||
      feature.properties === null
    ) {
      return false;
    }

    const [lng, lat] = feature.geometry.coordinates;
    const properties = feature.properties;
    return (
      typeof lng === "number" &&
      Number.isFinite(lng) &&
      lng >= -180 &&
      lng <= 180 &&
      typeof lat === "number" &&
      Number.isFinite(lat) &&
      lat >= -90 &&
      lat <= 90 &&
      "id" in properties &&
      typeof properties.id === "string" &&
      "name" in properties &&
      typeof properties.name === "string" &&
      "state" in properties &&
      typeof properties.state === "string" &&
      "category" in properties &&
      (properties.category === "station" || properties.category === "destination")
    );
  });
}
