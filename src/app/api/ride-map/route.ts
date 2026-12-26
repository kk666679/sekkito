import { RIDE_MAP_GEOJSON } from "@/lib/ride-locations";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  return Response.json(RIDE_MAP_GEOJSON);
}
