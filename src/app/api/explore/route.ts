import type { ExploreRouteCollection } from "@/lib/geo/types";

export const dynamic = "force-static";

// Only authoritative rail LineStrings belong here; station points are not a rail alignment.
const routes: ExploreRouteCollection = {
  type: "FeatureCollection",
  features: [],
};

export async function GET(): Promise<Response> {
  return Response.json(routes);
}
