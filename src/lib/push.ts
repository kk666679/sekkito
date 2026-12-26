import { PushNotifications, type Token, type PushNotificationSchema, type ActionPerformed } from "@capacitor/push-notifications";
import { Capacitor } from "@capacitor/core";
import { apiFetch } from "@/lib/api";

let initialized = false;

export async function initPush(): Promise<void> {
  if (initialized) return;
  if (!Capacitor.isNativePlatform()) return;
  initialized = true;

  let perm = await PushNotifications.checkPermissions();
  if (perm.receive === "prompt") {
    perm = await PushNotifications.requestPermissions();
  }
  if (perm.receive !== "granted") return;

  await PushNotifications.register();

  await PushNotifications.addListener("registration", async (token: Token) => {
    try {
      await apiFetch("/devices", {
        method: "POST",
        body: JSON.stringify({
          token: token.value,
          platform: Capacitor.getPlatform(),
        }),
      });
    } catch {
      // Token sync is retried on next app launch.
    }
  });

  await PushNotifications.addListener("registrationError", (error) => {
    console.error("Push registration error", error);
  });

  await PushNotifications.addListener(
    "pushNotificationReceived",
    (notification: PushNotificationSchema) => {
      console.log("Push received", notification.id);
    },
  );

  await PushNotifications.addListener(
    "pushNotificationActionPerformed",
    (action: ActionPerformed) => {
      const data = action.notification.data as {
        tripId?: string;
        stationId?: string;
        stationCode?: string;
        opportunityId?: string;
      } | undefined;
      if (data?.tripId) {
        window.dispatchEvent(
          new CustomEvent("sekkito:navigate", { detail: { path: `/trip/?id=${encodeURIComponent(data.tripId)}` } }),
        );
      } else if (data?.opportunityId) {
        window.dispatchEvent(
          new CustomEvent("sekkito:navigate", {
            detail: { path: `/biz/detail/?id=${encodeURIComponent(data.opportunityId)}` },
          }),
        );
      } else if (data?.stationCode) {
        window.dispatchEvent(
          new CustomEvent("sekkito:navigate", {
            detail: { path: `/ecrl/detail/?code=${encodeURIComponent(data.stationCode)}` },
          }),
        );
      } else if (data?.stationId) {
        window.dispatchEvent(new CustomEvent("sekkito:navigate", { detail: { path: "/ecrl/" } }));
      }
    },
  );
}
