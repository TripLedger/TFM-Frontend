"use client";

import { useCallback } from "react";
import { getInviteUrl } from "./inviteUrl";
import { copyText } from "@/lib/clipboard";
import { useCopy } from "@/components/copy";
import { useAddToast } from "@/store";
import type { DeviceContact } from "./useDeviceContacts";

export type ShareChannel =
  | "message"
  | "mail"
  | "whatsapp"
  | "twitter"
  | "telegram"
  | "instagram"
  | "snapchat"
  | "facebook"
  | "messenger";

interface UseInviteShareOptions {
  inviteToken: string;
  tripName: string;
}

function digitsOnly(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function useInviteShare({ inviteToken, tripName }: UseInviteShareOptions) {
  const addToast = useAddToast();
  const inviteUrl = inviteToken ? getInviteUrl(inviteToken) : "";
  const { copy, copied } = useCopy();

  const shareText = `Join ${tripName} on Tabr`;
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copyInviteUrl = useCallback(() => copyText(inviteUrl), [inviteUrl]);

  const handleCopy = useCallback(async () => {
    if (!inviteUrl) return;
    await copy(inviteUrl, "Link copied");
  }, [inviteUrl, copy]);

  const handleNativeShare = useCallback(async () => {
    if (!inviteUrl) return;

    const shareData: ShareData = {
      title: "Join my group on Tabr",
      text: shareText,
      url: inviteUrl,
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }

    const ok = await copyInviteUrl();
    if (ok) {
      addToast({
        message: "Link copied — open your messages app to share it",
        variant: "info",
        duration: 3200,
      });
    } else {
      addToast({
        message: "Couldn't share or copy the link. Please try again.",
        variant: "error",
      });
    }
  }, [inviteUrl, shareText, copyInviteUrl, addToast]);

  const openShareChannel = useCallback(
    (channel: ShareChannel, contact?: DeviceContact) => {
      if (!inviteUrl) return;

      const body = `${shareText}\n${inviteUrl}`;
      const encodedBody = encodeURIComponent(body);
      const phone = contact?.tel ? digitsOnly(contact.tel) : "";
      const email = contact?.email?.trim() ?? "";

      switch (channel) {
        case "message": {
          const sms = phone
            ? `sms:${phone}?&body=${encodedBody}`
            : `sms:?&body=${encodedBody}`;
          window.location.href = sms;
          break;
        }
        case "mail": {
          const to = email ? encodeURIComponent(email) : "";
          window.location.href = `mailto:${to}?subject=${encodeURIComponent(
            shareText
          )}&body=${encodedBody}`;
          break;
        }
        case "whatsapp": {
          const wa = phone
            ? `https://wa.me/${phone.replace(/^\+/, "")}?text=${encodedBody}`
            : `https://wa.me/?text=${encodedBody}`;
          window.open(wa, "_blank", "noopener,noreferrer");
          break;
        }
        case "twitter":
          window.open(
            `https://x.com/intent/post?text=${encodedBody}`,
            "_blank",
            "noopener,noreferrer"
          );
          break;
        case "snapchat":
          // Snap's web share entry point — opens Snapchat with the link attached.
          window.open(
            `https://www.snapchat.com/scan?attachmentUrl=${encodeURIComponent(
              inviteUrl
            )}`,
            "_blank",
            "noopener,noreferrer"
          );
          break;
        case "instagram":
          // Instagram has no "prefill a message" link. On phones, the system
          // share sheet hands the link straight to Instagram's own share target.
          if (typeof navigator.share === "function") {
            void handleNativeShare();
            break;
          }
          // No share sheet (desktop): copy, then open Instagram DMs to paste.
          void copyInviteUrl().then((ok) => {
            addToast({
              message: ok
                ? "Link copied — paste it in your Instagram chat"
                : "Open Instagram and paste your invite link",
              variant: "info",
              duration: 3200,
            });
            window.location.href = "https://www.instagram.com/direct/inbox/";
          });
          break;
        case "telegram":
          window.open(
            `https://t.me/share/url?url=${encodeURIComponent(
              inviteUrl
            )}&text=${encodeURIComponent(shareText)}`,
            "_blank",
            "noopener,noreferrer"
          );
          break;
        case "facebook":
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              inviteUrl
            )}`,
            "_blank",
            "noopener,noreferrer"
          );
          break;
        case "messenger": {
          // facebook.com/dialog/send needs a registered FB app_id and fails
          // silently without one — use the Messenger app link on phones.
          const isMobile =
            typeof navigator !== "undefined" &&
            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
          if (isMobile) {
            window.location.href = `fb-messenger://share/?link=${encodeURIComponent(
              inviteUrl
            )}`;
          } else {
            void handleNativeShare();
          }
          break;
        }
        default:
          void handleNativeShare();
      }
    },
    [inviteUrl, shareText, handleNativeShare, copyInviteUrl, addToast]
  );

  /** Prefer SMS / email for a contact; otherwise fall back to the system share sheet. */
  const shareWithContact = useCallback(
    async (contact: DeviceContact) => {
      if (contact.tel) {
        openShareChannel("message", contact);
        return;
      }
      if (contact.email) {
        openShareChannel("mail", contact);
        return;
      }
      await handleNativeShare();
    },
    [openShareChannel, handleNativeShare]
  );

  return {
    inviteUrl,
    copied,
    canNativeShare,
    handleCopy,
    handleNativeShare,
    openShareChannel,
    shareWithContact,
  };
}
