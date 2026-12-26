"use client";
import { Icon } from "@/components/icons/Icon";

import { Share } from "@capacitor/share";

type Props = {
  title: string;
  text: string;
  url?: string;
  className?: string;
};

export function ShareButton({ title, text, url, className }: Props) {
  async function onShare() {
    const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");
    try {
      await Share.share({ title, text, url: shareUrl, dialogTitle: title });
    } catch {
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title, text, url: shareUrl });
          return;
        } catch {
          // fall through
        }
      }
      if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(`${text}\n${shareUrl}`.trim());
      }
    }
  }

  return (
    <button type="button" className={className ?? "btn-secondary inline-flex items-center gap-2"} onClick={() => void onShare()}>
      <Icon name="share-2" size={16} aria-hidden="true" />
      Kongsi
    </button>
  );
}
