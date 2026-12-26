import { Geolocation, type Position } from "@capacitor/geolocation";

export type Coordinates = {
  lat: number;
  lng: number;
  accuracy?: number;
};

export async function getCurrentPosition(): Promise<Coordinates> {
  const perm = await Geolocation.requestPermissions();
  if (perm.location !== "granted") {
    throw new Error("Lokasi permission denied");
  }

  const position: Position = await Geolocation.getCurrentPosition({
    enableHighAccuracy: true,
    timeout: 10000,
  });

  return {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
    accuracy: position.coords.accuracy,
  };
}

export async function watchPosition(
  onPosition: (coords: Coordinates) => void,
  onError?: (message: string) => void,
): Promise<string> {
  const perm = await Geolocation.requestPermissions();
  if (perm.location !== "granted") {
    throw new Error("Lokasi permission denied");
  }

  return Geolocation.watchPosition({ enableHighAccuracy: true }, (position, err) => {
    if (err) {
      onError?.(err.message);
      return;
    }
    if (!position) return;
    onPosition({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
    });
  });
}

export async function clearWatch(watchId: string): Promise<void> {
  await Geolocation.clearWatch({ id: watchId });
}
