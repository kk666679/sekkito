export type PlaceKind = "STATION" | "MERCHANT" | "HOMESTAY" | "RIDE" | "OPPORTUNITY" | "DRIVER" | "PRODUCT" | "FOOD" | "TRAVEL";

export type PlaceProps = {
  id: string;
  kind: PlaceKind;
  name: string;
  state: string;
  verified: boolean;
  lastVerifiedAt: string | null;
  priceMyr: number | null;
  href: string;
};

export type PlaceFeature = GeoJSON.Feature<GeoJSON.Point, PlaceProps>;
export type PlaceCollection = GeoJSON.FeatureCollection<GeoJSON.Point, PlaceProps>;

/** A route is an authoritative WGS84 rail alignment, never a line inferred from station points. */
export type ExploreRouteProps = {
  id: string;
  name: string;
  mode: "RAIL";
  source: string;
};

export type ExploreRouteFeature = GeoJSON.Feature<GeoJSON.LineString, ExploreRouteProps>;
export type ExploreRouteCollection = GeoJSON.FeatureCollection<GeoJSON.LineString, ExploreRouteProps>;
