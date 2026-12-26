"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardPenerangan,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  DESTINATION_PRESETS,
  getRidePreset,
  isRideMapCollection,
  PICKUP_PRESETS,
  RIDE_STATES,
  type RideMapCollection,
} from "@/lib/ride-locations";
import { estimateFare, haversineKm, type VehicleClass } from "@/lib/ride-fare";
import { formatMyr } from "@/lib/money";
import type {
  RideIncident,
  RideMapPoint,
  RideMapSelection,
} from "@/components/map/RideMap";

const RideMap = dynamic(() => import("@/components/map/RideMap"), {
  ssr: false,
  loading: () => (
    <div
      className="h-[min(60dvh,500px)] min-h-[340px] animate-pulse rounded-xl border border-border bg-muted"
      role="status"
    >
      Memuatkan peta…
    </div>
  ),
});

const VEHICLE_CLASSES: VehicleClass[] = ["STANDARD", "XL", "PREMIUM"];
const VEHICLE_DESCRIPTIONS: Record<VehicleClass, string> = {
  STANDARD: "Harian",
  XL: "Ruang tambahan",
  PREMIUM: "Premium",
};

const INCIDENT_TYPES = [
  { value: "hazard", label: "Bahaya di jalan" },
  { value: "flood", label: "Banjir" },
  { value: "closure", label: "Jalan ditutup" },
  { value: "crash", label: "Kemalangan" },
] as const;

type IncidentType = (typeof INCIDENT_TYPES)[number]["value"];

function incidentLabel(type: IncidentType) {
  return INCIDENT_TYPES.find((item) => item.value === type)?.label ?? "Bahaya di jalan";
}

type RideDemoStatus =
  | "IDLE"
  | "SEARCHING"
  | "DRIVER_EN_ROUTE"
  | "DRIVER_ARRIVED"
  | "IN_TRIP"
  | "COMPLETED"
  | "CANCELLED";

const STATUS_LABELS: Record<RideDemoStatus, string> = {
  IDLE: "Sedia untuk demo",
  SEARCHING: "Mencari pemandu simulasi…",
  DRIVER_EN_ROUTE: "Pemandu simulasi menuju lokasi jemputan",
  DRIVER_ARRIVED: "Pemandu simulasi telah tiba",
  IN_TRIP: "Perjalanan demo sedang berlangsung",
  COMPLETED: "Perjalanan demo selesai",
  CANCELLED: "Permintaan demo dibatalkan",
};

const STATUS_PROGRESS: Record<RideDemoStatus, number> = {
  IDLE: 0,
  SEARCHING: 15,
  DRIVER_EN_ROUTE: 35,
  DRIVER_ARRIVED: 50,
  IN_TRIP: 75,
  COMPLETED: 100,
  CANCELLED: 0,
};

function isVehicleClass(value: string): value is VehicleClass {
  return VEHICLE_CLASSES.some((vehicleClass) => vehicleClass === value);
}

export default function RidePage() {
  const [pickup, setPickup] = useState<RideMapPoint>(() =>
    getRidePreset(PICKUP_PRESETS, "kb-siti-khadijah"),
  );
  const [dropoff, setDropoff] = useState<RideMapPoint>(() =>
    getRidePreset(DESTINATION_PRESETS, "kb-wakaf-che-yeh"),
  );
  const [destinationSearch, setDestinationSearch] = useState(
    () => getRidePreset(DESTINATION_PRESETS, "kb-wakaf-che-yeh").name,
  );
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>("STANDARD");
  const [mapSelection, setMapSelection] = useState<RideMapSelection | null>(null);
  const [rideStatus, setRideStatus] = useState<RideDemoStatus>("IDLE");
  const [formError, setFormError] = useState<string | null>(null);
  const [mapLocations, setMapLocations] = useState<RideMapCollection | null>(null);
  const [mapDataError, setMapDataError] = useState<string | null>(null);
  const [tileError, setTileError] = useState(false);
  const [mapNotice, setMapNotice] = useState("");
  const [locating, setLocating] = useState(false);
  const [navigationProgress, setNavigationProgress] = useState(0);
  const [navigationPaused, setNavigationPaused] = useState(false);
  const [followDriver, setFollowDriver] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const [incidentType, setIncidentType] = useState<IncidentType>("hazard");
  const [incidents, setIncidents] = useState<RideIncident[]>([]);

  const distanceKm = haversineKm(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
  const estimatedFare = estimateFare(distanceKm, vehicleClass);
  const estimatedMinutes = Math.max(5, Math.round(distanceKm * 2.5));
  const canEditRoute = ["IDLE", "COMPLETED", "CANCELLED"].includes(rideStatus);

  const driverPoint = useMemo<RideMapPoint | null>(() => {
    switch (rideStatus) {
      case "DRIVER_EN_ROUTE":
        return {
          id: "demo-driver",
          name: "Pemandu simulasi",
          lat: pickup.lat + 0.012,
          lng: pickup.lng + 0.012,
        };
      case "DRIVER_ARRIVED":
        return { ...pickup, id: "demo-driver", name: "Pemandu simulasi" };
      case "IN_TRIP":
        return {
          id: "demo-driver",
          name: "Pemandu simulasi",
          lat: pickup.lat + (dropoff.lat - pickup.lat) * (navigationProgress / 100),
          lng: pickup.lng + (dropoff.lng - pickup.lng) * (navigationProgress / 100),
        };
      case "COMPLETED":
        return { ...dropoff, id: "demo-driver", name: "Pemandu simulasi" };
      default:
        return null;
    }
  }, [dropoff, navigationProgress, pickup, rideStatus]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMapLocations() {
      try {
        const response = await fetch("/api/ride-map", {
          cache: "force-cache",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const payload: unknown = await response.json();
        if (!isRideMapCollection(payload)) {
          throw new Error("Respons peta bukan GeoJSON FeatureCollection yang sah.");
        }
        setMapLocations(payload);
      } catch (error) {
        if (controller.signal.aborted) return;
        setMapDataError(
          error instanceof Error ? error.message : "Ralat tidak diketahui ketika memuatkan GeoJSON.",
        );
      }
    }

    void loadMapLocations();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const destinationId = new URLSearchParams(window.location.search).get("destination");
    if (!destinationId) return;

    const destination = DESTINATION_PRESETS.find((location) => location.id === destinationId);
    if (!destination) {
      setFormError("Destinasi daripada pautan Teroka tidak dikenali.");
      return;
    }

    setDropoff(destination);
    setDestinationSearch(destination.name);
    setMapNotice(`Destinasi ${destination.name} dipilih daripada Teroka.`);
  }, []);

  useEffect(() => {
    if (rideStatus !== "SEARCHING") return;
    const timeoutId = window.setTimeout(() => setRideStatus("DRIVER_EN_ROUTE"), 900);
    return () => window.clearTimeout(timeoutId);
  }, [rideStatus]);

  useEffect(() => {
    if (rideStatus !== "IN_TRIP" || navigationPaused) return;
    const intervalId = window.setInterval(() => {
      setNavigationProgress((progress) => Math.min(100, progress + 100 / 60));
    }, 250);
    return () => window.clearInterval(intervalId);
  }, [navigationPaused, rideStatus]);

  useEffect(() => {
    if (rideStatus !== "IN_TRIP" || navigationProgress < 100) return;
    setRideStatus("COMPLETED");
    setNavigationPaused(false);
    setFollowDriver(false);
  }, [navigationProgress, rideStatus]);

  function choosePreset(field: RideMapSelection, code: string) {
    if (code === (field === "pickup" ? pickup.id : dropoff.id)) return;
    const points = field === "pickup" ? PICKUP_PRESETS : DESTINATION_PRESETS;
    const point = points.find((location) => location.id === code);
    if (!point) {
      setFormError("Pilih lokasi daripada senarai yang tersedia.");
      return;
    }
    if (field === "pickup") setPickup(point);
    else {
      setDropoff(point);
      setDestinationSearch(point.name);
    }
    setMapSelection(null);
    setRideStatus("IDLE");
    setNavigationProgress(0);
    setNavigationPaused(false);
    setFollowDriver(false);
    setFormError(null);
    setMapNotice("");
  }

  function chooseMapPoint(field: RideMapSelection, lat: number, lng: number) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setFormError("Peta memberikan koordinat yang tidak sah. Cuba pilih titik lain.");
      setMapSelection(null);
      return;
    }

    const point: RideMapPoint = {
      id: `map-${field}`,
      name: `Pin peta (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      lat,
      lng,
    };
    if (field === "pickup") setPickup(point);
    else {
      setDropoff(point);
      setDestinationSearch(point.name);
    }
    setMapSelection(null);
    setRideStatus("IDLE");
    setNavigationProgress(0);
    setNavigationPaused(false);
    setFollowDriver(false);
    setFormError(null);
    setMapNotice("Pin peta dikemas kini.");
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setMapNotice("Lokasi tidak disokong pada peranti ini.");
      return;
    }

    setLocating(true);
    setMapNotice("Menunggu kebenaran lokasi peranti…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (
          !Number.isFinite(coords.latitude) ||
          !Number.isFinite(coords.longitude) ||
          Math.abs(coords.latitude) > 90 ||
          Math.abs(coords.longitude) > 180
        ) {
          setMapNotice("Koordinat lokasi tidak sah. Cuba semula.");
          setLocating(false);
          return;
        }
        setPickup({
          id: "device-location",
          name: "Lokasi peranti",
          lat: coords.latitude,
          lng: coords.longitude,
        });
        setMapSelection(null);
        setRideStatus("IDLE");
        setNavigationProgress(0);
        setFollowDriver(false);
        setMapNotice("Lokasi digunakan sebagai jemputan pada peranti ini sahaja.");
        setLocating(false);
      },
      (error) => {
        setMapNotice(
          error.code === error.PERMISSION_DENIED
            ? "Kebenaran lokasi ditolak. Anda boleh pilih jemputan pada peta."
            : error.code === error.POSITION_UNAVAILABLE
              ? "Lokasi semasa tidak tersedia. Cuba lagi."
              : "Permintaan lokasi tamat masa. Cuba lagi.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  }

  function reportIncident() {
    const location = driverPoint ?? pickup;
    setIncidents((current) => [
      ...current.slice(-19),
      {
        label: incidentLabel(incidentType),
        lat: location.lat,
        lng: location.lng,
      },
    ]);
    setMapNotice(
      `${incidentLabel(incidentType)} ditambah sebagai laporan demo berhampiran ${location.name}. Tidak dikongsi.`,
    );
  }

  function submitDemoRide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!Number.isFinite(distanceKm) || distanceKm < 0.01) {
      setFormError("Pilih lokasi jemputan dan destinasi yang berbeza.");
      return;
    }
    if (destinationSearch.trim() !== dropoff.name) {
      setFormError("Pilih destinasi cadangan atau tetapkan pin pada peta.");
      return;
    }

    setMapSelection(null);
    setNavigationProgress(0);
    setNavigationPaused(false);
    setRideStatus("SEARCHING");
  }

  function progressDemo() {
    if (rideStatus === "DRIVER_EN_ROUTE") setRideStatus("DRIVER_ARRIVED");
    else if (rideStatus === "DRIVER_ARRIVED") {
      setNavigationProgress(0);
      setNavigationPaused(false);
      setFollowDriver(true);
      setRideStatus("IN_TRIP");
    }
  }

  const canCancel = ["SEARCHING", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED"].includes(rideStatus);

  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Icon name="car" size={14} aria-hidden="true" />
            Sekkito · E-hailing
          </p>
          <h1 className="mt-1 text-2xl font-bold">Perjalanan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Navigasi demo dengan pergerakan pemandu, kawalan peta dan laporan jalan setempat.
          </p>
        </div>
        <Badge variant="secondary">NAVIGASI DEMO</Badge>
      </header>

      <Alert className="border-primary/25 bg-primary/5">
        <Icon name="circle-alert" aria-hidden="true" />
        <AlertTitle>Tiada dispatch atau bayaran sebenar</AlertTitle>
        <AlertPenerangan>
          Tiada dispatch, trafik langsung atau bayaran sebenar. Lokasi peranti hanya diminta selepas
          anda memilihnya dan kekal dalam pelayar; OpenStreetMap menerima permintaan tile untuk
          kawasan peta yang dilihat. Laluan dan laporan ialah simulasi tempatan, bukan panduan jalan.
        </AlertPenerangan>
      </Alert>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
        <section className="space-y-3" aria-label="Peta perjalanan">
          <Card>
            <CardHeader>
              <CardTitle className="inline-flex items-center gap-2">
                <Icon name="map" size={18} aria-hidden="true" />
                Peta perjalanan
              </CardTitle>
              <CardPenerangan>
                Pilih jemputan atau destinasi, kemudian tekan titik pada peta.
              </CardPenerangan>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  type="button"
                  size="sm"
                  variant={mapSelection === "pickup" ? "default" : "outline"}
                  aria-pressed={mapSelection === "pickup"}
                  disabled={!canEditRoute}
                  onClick={() => setMapSelection(mapSelection === "pickup" ? null : "pickup")}
                >
                  <Icon name="map-pin" size={15} aria-hidden="true" />
                  Pilih jemputan pada peta
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mapSelection === "dropoff" ? "default" : "outline"}
                  aria-pressed={mapSelection === "dropoff"}
                  disabled={!canEditRoute}
                  onClick={() => setMapSelection(mapSelection === "dropoff" ? null : "dropoff")}
                >
                  <Icon name="navigation" size={15} aria-hidden="true" />
                  Pilih destinasi pada peta
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!canEditRoute || locating}
                  onClick={useMyLocation}
                >
                  <Icon name="locate-fixed" size={15} aria-hidden="true" />
                  {locating ? "Mencari lokasi…" : "Lokasi saya"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setFollowDriver(false);
                    setFocusRequest((request) => request + 1);
                  }}
                >
                  Pusatkan laluan
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={followDriver ? "default" : "outline"}
                  aria-pressed={followDriver}
                  disabled={!driverPoint}
                  onClick={() => setFollowDriver((following) => !following)}
                >
                  <Icon name="navigation" size={15} aria-hidden="true" />
                  {followDriver ? "Hentikan ikut" : "Ikut pemandu"}
                </Button>
              </div>
              <p className="min-h-5 text-xs text-muted-foreground" role="status">
                {mapSelection
                  ? `Tekan peta untuk menetapkan ${mapSelection === "pickup" ? "jemputan" : "destinasi"}.`
                  : mapNotice || "Pilih pin pada peta atau gunakan kawalan navigasi demo."}
              </p>
            </CardHeader>
            <CardContent>
              <RideMap
                pickup={pickup}
                dropoff={dropoff}
                driver={driverPoint}
                incidents={incidents}
                selection={mapSelection}
                places={mapLocations}
                navigationActive={rideStatus === "IN_TRIP" && !navigationPaused}
                followDriver={followDriver}
                focusRequest={focusRequest}
                onMapSelect={chooseMapPoint}
                onUserPan={() => setFollowDriver(false)}
                onTileError={() => setTileError(true)}
              />
              {tileError && (
                <Alert variant="destructive" className="mt-3" role="status">
                  <Icon name="map" aria-hidden="true" />
                  <AlertTitle>Peta asas tidak dapat dimuatkan</AlertTitle>
                  <AlertPenerangan>
                    Semak sambungan internet. Pin laluan demo masih boleh digunakan.
                  </AlertPenerangan>
                </Alert>
              )}
              {mapDataError && (
                <Alert variant="destructive" className="mt-3">
                  <Icon name="circle-alert" aria-hidden="true" />
                  <AlertTitle>Data GeoJSON tidak dapat dimuatkan</AlertTitle>
                  <AlertPenerangan>{mapDataError}</AlertPenerangan>
                </Alert>
              )}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-emerald-700" aria-hidden="true" />
                  Jemputan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-rose-600" aria-hidden="true" />
                  Destinasi
                </span>
                {driverPoint && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-teal-700" aria-hidden="true" />
                    Pemandu simulasi
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-5 border-t-2 border-dashed border-primary" aria-hidden="true" />
                  Laluan garis terus demo
                </span>
                {incidents.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-red-600" aria-hidden="true" />
                    Laporan demo ({incidents.length})
                  </span>
                )}
              </div>
              <div className="mt-4 rounded-xl border border-border bg-muted/40 p-3">
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-44 flex-1 space-y-1.5">
                    <Label htmlFor="ride-incident">Laporan jalan demo</Label>
                    <NativeSelect
                      id="ride-incident"
                      value={incidentType}
                      onChange={(event) => {
                        const value = event.target.value;
                        const match = INCIDENT_TYPES.find((item) => item.value === value);
                        if (match) setIncidentType(match.value);
                      }}
                    >
                      {INCIDENT_TYPES.map((item) => (
                        <NativeSelectOption key={item.value} value={item.value}>
                          {item.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </div>
                  <Button type="button" variant="outline" onClick={reportIncident}>
                    <Icon name="triangle-alert" size={15} aria-hidden="true" />
                    Laporkan
                  </Button>
                  {incidents.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setIncidents([]);
                        setMapNotice("Laporan demo dipadam daripada peta.");
                      }}
                    >
                      Padam laporan
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Pin laporan ditambah berhampiran jemputan atau pemandu simulasi dan hanya kelihatan
                  dalam sesi ini. Ia tidak dihantar atau disahkan sebagai keadaan sebenar.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Butiran perjalanan</CardTitle>
              <CardPenerangan>
                Destinasi popular bukan stesen di Kelantan, Terengganu dan Pahang.
              </CardPenerangan>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitDemoRide} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ride-pickup" className="inline-flex items-center gap-2">
                    <Icon name="map-pin" size={14} aria-hidden="true" />
                    Lokasi jemputan
                  </Label>
                  <NativeSelect
                    id="ride-pickup"
                    className="w-full [&>select]:h-11"
                    value={pickup.id}
                    disabled={!canEditRoute}
                    onChange={(event) => choosePreset("pickup", event.target.value)}
                  >
                    {(pickup.id.startsWith("map-") || pickup.id === "device-location") && (
                      <NativeSelectOption value={pickup.id}>{pickup.name}</NativeSelectOption>
                    )}
                    {RIDE_STATES.map((state) => (
                      <NativeSelectOptGroup key={state} label={state}>
                        {PICKUP_PRESETS.filter((location) => location.state === state).map((location) => (
                          <NativeSelectOption key={location.id} value={location.id}>
                            {location.name}
                          </NativeSelectOption>
                        ))}
                      </NativeSelectOptGroup>
                    ))}
                  </NativeSelect>
                  <p className="text-xs text-muted-foreground">
                    {pickup.lat.toFixed(4)}, {pickup.lng.toFixed(4)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ride-destination-search" className="inline-flex items-center gap-2">
                    <Icon name="navigation" size={14} aria-hidden="true" />
                    Cari destinasi
                  </Label>
                  <Input
                    id="ride-destination-search"
                    type="search"
                    list="ride-destination-options"
                    autoComplete="off"
                    className="h-11"
                    placeholder="Contoh: Pasar Payang"
                    value={destinationSearch}
                    disabled={!canEditRoute}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      setDestinationSearch(value);
                      const match = DESTINATION_PRESETS.find(
                        (location) =>
                          location.name.toLocaleLowerCase() === value.trim().toLocaleLowerCase(),
                      );
                      if (match) choosePreset("dropoff", match.id);
                    }}
                  />
                  <datalist id="ride-destination-options">
                    {DESTINATION_PRESETS.map((location) => (
                      <option key={location.id} value={location.name} label={location.state} />
                    ))}
                  </datalist>
                  <p className="text-xs text-muted-foreground">
                    {dropoff.lat.toFixed(4)}, {dropoff.lng.toFixed(4)}
                  </p>
                </div>

                <fieldset>
                  <legend className="mb-2 inline-flex items-center gap-2 text-sm font-medium">
                    <Icon name="car" size={14} aria-hidden="true" />
                    Kelas kenderaan
                  </legend>
                  <RadioGroup
                    value={vehicleClass}
                    onValueChange={(value) => {
                      if (isVehicleClass(value)) {
                        setVehicleClass(value);
                        if (rideStatus === "COMPLETED" || rideStatus === "CANCELLED") {
                          setRideStatus("IDLE");
                        }
                      }
                    }}
                    aria-label="Kelas kenderaan"
                    className="grid grid-cols-3 gap-2"
                  >
                    {VEHICLE_CLASSES.map((item) => (
                      <Label
                        key={item}
                        htmlFor={`ride-vehicle-${item}`}
                        className="flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-border bg-background px-2 py-2 text-center transition has-[[data-checked]]:border-primary/50 has-[[data-checked]]:bg-primary/10"
                      >
                        <span className="flex items-center gap-1.5 text-xs font-semibold">
                          <RadioGroupItem
                            id={`ride-vehicle-${item}`}
                            value={item}
                            aria-label={item}
                            disabled={!canEditRoute}
                          />
                          {item}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {VEHICLE_DESCRIPTIONS[item]}
                        </span>
                      </Label>
                    ))}
                  </RadioGroup>
                </fieldset>

                <div className="flex items-end justify-between gap-3 rounded-xl bg-muted/70 p-3">
                  <div>
                    <p className="text-sm font-medium">Anggaran demo</p>
                    <p className="text-xs text-muted-foreground">
                      {distanceKm.toFixed(1)} km garis terus · kira-kira {estimatedMinutes} min
                    </p>
                  </div>
                  <p className="shrink-0 text-xl font-bold tabular-nums">{formatMyr(estimatedFare)}</p>
                </div>

                {formError && (
                  <Alert variant="destructive">
                    <Icon name="circle-alert" aria-hidden="true" />
                    <AlertTitle>Semak butiran perjalanan</AlertTitle>
                    <AlertPenerangan>{formError}</AlertPenerangan>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={!canEditRoute}
                  size="lg"
                  className="h-12 w-full"
                >
                  <Icon name="navigation" size={16} aria-hidden="true" />
                  Mulakan demo perjalanan
                </Button>
              </form>
            </CardContent>
          </Card>

          {rideStatus !== "IDLE" && (
            <Card aria-live="polite">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="inline-flex items-center gap-2">
                      <Icon name="clock" size={16} aria-hidden="true" />
                      Status perjalanan
                    </CardTitle>
                    <CardPenerangan className="mt-1">{STATUS_LABELS[rideStatus]}</CardPenerangan>
                  </div>
                  <Badge variant="secondary">SIMULASI</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress
                  value={rideStatus === "IN_TRIP" ? navigationProgress : STATUS_PROGRESS[rideStatus]}
                  aria-label="Kemajuan simulasi perjalanan"
                >
                  <ProgressLabel>Status demo</ProgressLabel>
                  <ProgressValue />
                </Progress>
                <div className="rounded-xl border border-border p-3 text-sm">
                  <p className="font-medium">{vehicleClass} · Pemandu simulasi</p>
                  <p className="mt-1 text-muted-foreground">
                    {pickup.name} → {dropoff.name}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Anggaran demo {formatMyr(estimatedFare)} · tiada bayaran diproses
                  </p>
                </div>

                {rideStatus === "SEARCHING" && (
                  <p className="text-sm text-muted-foreground" role="status">
                    Simulasi padanan pemandu akan diteruskan secara automatik.
                  </p>
                )}
                {["DRIVER_EN_ROUTE", "DRIVER_ARRIVED"].includes(rideStatus) && (
                  <Button type="button" className="w-full" onClick={progressDemo}>
                    {rideStatus === "DRIVER_EN_ROUTE"
                      ? "Simulasikan pemandu tiba"
                      : "Mulakan navigasi demo"}
                  </Button>
                )}
                {rideStatus === "IN_TRIP" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Kemajuan simulasi</span>
                      <span className="font-semibold tabular-nums">
                        {Math.round(navigationProgress)}% · kira-kira{" "}
                        {Math.max(
                          0,
                          Math.ceil(estimatedMinutes * (1 - navigationProgress / 100)),
                        )}{" "}
                        min lagi
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setNavigationPaused((paused) => !paused)}
                    >
                      {navigationPaused ? "Sambung simulasi" : "Jeda simulasi"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        setRideStatus("COMPLETED");
                        setNavigationPaused(false);
                        setFollowDriver(false);
                      }}
                    >
                      Tamatkan simulasi
                    </Button>
                  </div>
                )}
                {canCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setRideStatus("CANCELLED");
                      setNavigationPaused(false);
                      setFollowDriver(false);
                    }}
                  >
                    Batalkan simulasi
                  </Button>
                )}
                {["COMPLETED", "CANCELLED"].includes(rideStatus) && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setRideStatus("IDLE");
                      setNavigationProgress(0);
                      setNavigationPaused(false);
                      setFollowDriver(false);
                    }}
                  >
                    Tetapkan semula demo
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          <Card size="sm">
            <CardHeader>
              <CardTitle className="inline-flex items-center gap-2 text-sm">
                <Icon name="circle-help" size={15} aria-hidden="true" />
                Had demo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p>• Lokasi peranti hanya diminta selepas anda menekan “Lokasi saya”.</p>
              <p>• Laluan dan jarak ialah garis terus; tiada giliran jalan atau trafik langsung.</p>
              <p>• Pemandu, laporan, status dan tambang ialah simulasi tempatan sahaja.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
