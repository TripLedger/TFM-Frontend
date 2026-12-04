"use client";

import { useMemo, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import {
  MoreHorizontal,
  Plus,
  UserRound,
} from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  MailAppIcon,
  MessagesIcon,
  MessengerIcon,
  SnapchatIcon,
  TelegramIcon,
  WhatsAppIcon,
  XLogoIcon,
} from "./ShareAppIcons";
import { authStackCtaClass } from "@/features/auth";
import { CopyIcon } from "@/components/copy";
import {
  getInviteBrandedPath,
  useDeviceContacts,
  useInviteShare,
  type DeviceContact,
  type ShareChannel,
} from "@/features/trips";
import { LightHomeOverlay } from "./LightHomeOverlay";
import { cn } from "@/lib/utils";
import { AppImage } from "@/components/media";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5921B5] focus-visible:ring-offset-2 focus-visible:ring-offset-white";

type ShareIcon = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;

/** Quick-share shortcuts with real brand marks (the OS share sheet covers every other app). */
const SHARE_APPS: {
  id: ShareChannel;
  label: string;
  className: string;
  icon: ShareIcon;
}[] = [
  { id: "whatsapp", label: "WhatsApp", className: "bg-[#25D366]", icon: WhatsAppIcon },
  {
    id: "instagram",
    label: "Instagram",
    className: "bg-[radial-gradient(circle_at_30%_107%,#FDF497_0%,#FD5949_45%,#D6249F_60%,#285AEB_90%)]",
    icon: InstagramIcon,
  },
  { id: "snapchat", label: "Snapchat", className: "bg-[#FFFC00]", icon: SnapchatIcon },
  {
    id: "message",
    label: "Messages",
    className: "bg-gradient-to-b from-[#5BF675] to-[#0CBD2A]",
    icon: MessagesIcon,
  },
  { id: "twitter", label: "X", className: "bg-black", icon: XLogoIcon },
  { id: "telegram", label: "Telegram", className: "bg-[#26A5E4]", icon: TelegramIcon },
  { id: "facebook", label: "Facebook", className: "bg-[#0866FF]", icon: FacebookIcon },
  {
    id: "messenger",
    label: "Messenger",
    className: "bg-gradient-to-br from-[#00B2FF] via-[#7B3FF2] to-[#FF5C87]",
    icon: MessengerIcon,
  },
  {
    id: "mail",
    label: "Mail",
    className: "bg-gradient-to-b from-[#1AC8FF] to-[#1A8CFF]",
    icon: MailAppIcon,
  },
];

/**
 * Websites can't see which apps are installed (browser privacy rule), so the
 * row learns instead: apps this person shares to most move to the front, the
 * way a phone's share sheet surfaces your usual apps. "More" opens the phone's
 * own share sheet with every installed app.
 */
const SHARE_USAGE_KEY = "tabr_share_app_usage_v1";

function readShareUsage(): Partial<Record<ShareChannel, number>> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(SHARE_USAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function recordShareUsage(channel: ShareChannel) {
  try {
    const usage = readShareUsage();
    usage[channel] = (usage[channel] ?? 0) + 1;
    localStorage.setItem(SHARE_USAGE_KEY, JSON.stringify(usage));
  } catch {
    // ignore
  }
}

function orderShareApps() {
  const usage = readShareUsage();
  return SHARE_APPS.map((app, index) => ({ app, index }))
    .sort(
      (a, b) =>
        (usage[b.app.id] ?? 0) - (usage[a.app.id] ?? 0) || a.index - b.index
    )
    .map(({ app }) => app);
}

function ContactAvatar({
  contact,
  selected,
}: {
  contact: DeviceContact;
  selected?: boolean;
}) {
  return (
    <span className="relative">
      {contact.avatarUrl ? (
        <AppImage
          src={contact.avatarUrl}
          alt=""
          width={56}
          height={56}
          className={cn(
            "h-14 w-14 rounded-full object-cover",
            selected && "ring-2 ring-[#5921B5] ring-offset-2"
          )}
        />
      ) : (
        <span
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-full",
            "bg-[#EDE7F6] text-[#5921B5]",
            selected && "ring-2 ring-[#5921B5] ring-offset-2"
          )}
        >
          <UserRound className="h-6 w-6" strokeWidth={1.75} />
        </span>
      )}
    </span>
  );
}

interface ShareWithFriendsOverlayProps {
  open: boolean;
  inviteToken: string;
  tripName: string;
  onClose?: () => void;
}

export function ShareWithFriendsOverlay({
  open,
  inviteToken,
  tripName,
  onClose,
}: ShareWithFriendsOverlayProps) {
  const brandedPath = inviteToken ? getInviteBrandedPath(inviteToken) : "";
  const {
    copied,
    canNativeShare,
    handleCopy,
    handleNativeShare,
    openShareChannel,
    shareWithContact,
  } = useInviteShare({ inviteToken, tripName });
  const { supported, contacts, picking, error, pickContacts } =
    useDeviceContacts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // Re-rank each time the sheet opens so last session's habits apply.
  const shareApps = useMemo(() => (open ? orderShareApps() : SHARE_APPS), [open]);

  const selectedContacts = useMemo(
    () => contacts.filter((c) => selectedIds.includes(c.id)),
    [contacts, selectedIds]
  );

  const toggleContact = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSend = async () => {
    if (!inviteToken) return;

    if (selectedContacts.length === 1) {
      await shareWithContact(selectedContacts[0]);
      return;
    }

    if (selectedContacts.length > 1) {
      // Multi-select: open system share sheet with the invite link.
      await handleNativeShare();
      return;
    }

    await handleNativeShare();
  };

  return (
    <LightHomeOverlay
      open={open}
      onClose={onClose}
      ariaLabel="Share with friends"
      sheetClassName="max-h-[92dvh] overflow-y-auto px-5 pt-8 xs:px-6"
    >
      <div className="flex flex-col items-center text-center">
        <h2 className="text-tabr-ink-paragraph-large-medium w-full">
          Share with friends
        </h2>
        <p
          className={cn(
            "mt-1 w-full text-center",
            "font-[family-name:var(--font-definitions-font-family-body,Geist)]",
            "text-[length:var(--paragraph-large-font-size,18px)] font-medium",
            "leading-[var(--paragraph-large-line-height,27px)]",
            "text-[var(--text-secondary-500,#716D7D)]"
          )}
        >
          Start building experiences with your crew
        </p>
      </div>

      <div className="my-5 h-px w-full bg-[#E5E5E5]" aria-hidden />

      <button
        type="button"
        onClick={() => void handleCopy()}
        disabled={!inviteToken}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl border border-[#E5E5E5] bg-white px-4 py-3",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
          "text-left transition-[background-color,transform] duration-150 hover:bg-[#FAFAFA] active:scale-[0.985]",
          focusRing,
          "disabled:opacity-50"
        )}
        aria-label={copied ? "Invite link copied" : "Copy invite link"}
      >
        <span
          className={cn(
            "h-[22px] min-w-0 flex-1 truncate",
            "text-[16px] font-normal leading-[22px] tracking-[-0.408px] text-black",
            "[font-feature-settings:'case'_on]"
          )}
        >
          {brandedPath || "Generating invite link…"}
        </span>
        <CopyIcon
          copied={copied}
          className="shrink-0"
          copyClassName="text-[#8E8E93]"
          strokeWidth={1.75}
        />
      </button>

      <section className="mt-8" aria-labelledby="share-contacts-heading">
        <div className="flex items-center justify-between gap-3">
          <h3
            id="share-contacts-heading"
            className="text-tabr-ink-paragraph-medium text-left"
          >
            Share to contacts
          </h3>
          {supported ? (
            <button
              type="button"
              onClick={() => void pickContacts()}
              disabled={picking}
              className={cn(
                "shrink-0 text-[13px] font-medium text-[#5921B5]",
                "disabled:opacity-60",
                focusRing
              )}
            >
              {picking ? "Opening…" : contacts.length ? "Add more" : "Choose"}
            </button>
          ) : null}
        </div>

        {error ? (
          <p className="mt-2 text-left text-[13px] leading-5 text-[#F43F5E]">
            {error}
          </p>
        ) : null}

        {contacts.length > 0 ? (
          <ul className="mt-4 flex gap-4 overflow-x-auto pb-1">
            {contacts.map((contact) => {
              const selected = selectedIds.includes(contact.id);
              return (
                <li key={contact.id} className="w-[72px] shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleContact(contact.id)}
                    onDoubleClick={() => void shareWithContact(contact)}
                    className={cn("flex w-full flex-col items-center", focusRing)}
                    aria-pressed={selected}
                  >
                    <ContactAvatar contact={contact} selected={selected} />
                    <span className="text-tabr-ink-paragraph-mini mt-2 line-clamp-2 w-full text-center">
                      {contact.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (supported) {
                void pickContacts();
                return;
              }
              void handleNativeShare();
            }}
            disabled={picking || !inviteToken}
            className={cn(
              "mt-4 flex w-full items-center gap-3 rounded-2xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-4 py-3.5",
              "text-left transition-colors hover:bg-[#F4F4F5]",
              focusRing,
              "disabled:opacity-50"
            )}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#5921B5] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
              <Plus className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-[#15131A]">
                {supported
                  ? "Choose from your contacts"
                  : canNativeShare
                    ? "Share with someone on this device"
                    : "Copy the link to invite friends"}
              </span>
              <span className="mt-0.5 block text-[12px] leading-4 text-[#716D7D]">
                {supported
                  ? "Photos and names come from your phone — nothing is uploaded."
                  : canNativeShare
                    ? "Opens your phone’s share sheet with installed apps."
                    : "Contact access isn’t available in this browser."}
              </span>
            </span>
          </button>
        )}
      </section>

      <div className="my-6 h-px w-full bg-[#E5E5E5]" aria-hidden />

      <section aria-labelledby="share-via-heading">
        <h3
          id="share-via-heading"
          className="text-tabr-ink-paragraph-medium text-left"
        >
          Share via
        </h3>

        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {shareApps.map((app) => {
            const Icon = app.icon;
            return (
              <li key={app.id} className="w-[64px] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    recordShareUsage(app.id);
                    openShareChannel(app.id, selectedContacts[0]);
                  }}
                  disabled={!inviteToken}
                  aria-label={`Share via ${app.label}`}
                  className={cn(
                    "flex w-full flex-col items-center disabled:opacity-50",
                    focusRing
                  )}
                >
                  <span
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-[16px]",
                      app.className
                    )}
                  >
                    <Icon className="h-7 w-7 text-white" strokeWidth={1.75} />
                  </span>
                  <span className="text-tabr-ink-paragraph-mini-secondary mt-2 truncate text-center">
                    {app.label}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="w-[64px] shrink-0">
            {/* Phone's own share sheet: every installed app, real icons. */}
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              disabled={!inviteToken}
              aria-label={
                canNativeShare ? "More apps" : "Copy link to share in other apps"
              }
              className={cn(
                "flex w-full flex-col items-center disabled:opacity-50",
                focusRing
              )}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-[#F2F2F7]">
                <MoreHorizontal className="h-7 w-7 text-[#3C3C43]" strokeWidth={2} />
              </span>
              <span className="text-tabr-ink-paragraph-mini-secondary mt-2 truncate text-center">
                More
              </span>
            </button>
          </li>
        </ul>
      </section>

      <div className="mt-8 pt-2">
        <button
          type="button"
          onClick={() => void handleSend()}
          disabled={!inviteToken}
          className={cn("w-full", authStackCtaClass(!!inviteToken), focusRing)}
        >
          Send
        </button>
      </div>
    </LightHomeOverlay>
  );
}
