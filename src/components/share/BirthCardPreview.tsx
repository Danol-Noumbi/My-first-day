"use client";

import { SITE_URL } from "@/lib/site";
import { toBlob } from "html-to-image";
import { Copy, Download, Link, MessageCircle, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/context";
import { WEATHER_THEMES } from "@/lib/theme/weather-theme-config";
import { themeToCssVars } from "@/lib/theme/weather-theme-mapper";
import { BirthCard, CARD_HEIGHT, CARD_WIDTH, type BirthCardProps } from "./BirthCard";

const PREVIEW_WIDTH = 270;

/** La capture se fait en 1080 × 1920, quel que soit l'écran. */
async function capture(node: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  const options = { width: CARD_WIDTH, height: CARD_HEIGHT, pixelRatio: 1 };
  // Safari iOS oublie parfois les polices au premier passage : on capture deux fois.
  await toBlob(node, options);
  const blob = await toBlob(node, options);
  if (!blob) throw new Error("capture vide");
  return blob;
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

type ImageState = { status: "preparing" | "failed" } | { status: "ready"; file: File };

/** Aperçu et actions. Monté seulement une fois le prénom choisi. */
function CardActions({
  name,
  onEditName,
  ...card
}: BirthCardProps & { name: string; onEditName: () => void }) {
  const { t } = useI18n();
  const cardRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<ImageState>({ status: "preparing" });
  const [notice, setNotice] = useState("");
  const date = card.birth.date;

  // L'image est préparée à l'avance : le partage doit suivre immédiatement le toucher.
  useEffect(() => {
    let cancelled = false;
    const node = cardRef.current;
    if (!node) return;
    capture(node)
      .then((blob) => {
        const file = new File([blob], `myfirstday-${date}.png`, { type: "image/png" });
        if (!cancelled) setImage({ status: "ready", file });
      })
      .catch((error) => {
        console.error("birth-card", error);
        if (!cancelled) setImage({ status: "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const ready = image.status === "ready" ? image.file : null;
  const message = `${t.card.message} ${SITE_URL}`;

  const share = async (file: File) => {
    if (!navigator.canShare?.({ files: [file] })) return download(file);
    try {
      await navigator.share({ files: [file], title: t.app.name, text: message });
    } catch (error) {
      // AbortError : la personne a simplement refermé la feuille de partage.
      if ((error as Error).name !== "AbortError") download(file);
    }
  };

  const copy = async (write: () => Promise<void>, success: string) => {
    try {
      await write();
      setNotice(success);
    } catch {
      setNotice(t.card.copyFailed);
    }
  };

  const scale = PREVIEW_WIDTH / CARD_WIDTH;
  const status =
    image.status === "preparing"
      ? t.card.preparing
      : image.status === "failed"
        ? t.card.failed
        : notice;

  return (
    <>
      <div
        role="img"
        aria-label={t.card.alt}
        className="shrink-0 overflow-hidden rounded-[24px] shadow-xl"
        style={{ width: PREVIEW_WIDTH, height: CARD_HEIGHT * scale }}
      >
        {/* La mise à l'échelle porte sur le parent : la carte capturée reste intacte. */}
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <BirthCard {...card} name={name} ref={cardRef} />
        </div>
      </div>

      <p role="status" className="min-h-5 text-sm">
        {status}
      </p>

      <Button
        variant="warm"
        className="w-full"
        disabled={!ready}
        onClick={() => ready && share(ready)}
      >
        <Share2 aria-hidden="true" className="size-4" />
        {t.card.share}
      </Button>
      <div className="grid w-full grid-cols-2 gap-2">
        <Button disabled={!ready} onClick={() => ready && download(ready)}>
          <Download aria-hidden="true" className="size-4" />
          {t.card.download}
        </Button>
        <Button
          variant="glass"
          disabled={!ready}
          onClick={() =>
            ready &&
            copy(
              () => navigator.clipboard.write([new ClipboardItem({ "image/png": ready })]),
              t.card.imageCopied,
            )
          }
        >
          <Copy aria-hidden="true" className="size-4" />
          {t.card.copyImage}
        </Button>
        <Button
          variant="glass"
          onClick={() =>
            window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener")
          }
        >
          <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
          {t.card.whatsapp}
        </Button>
        <Button
          variant="glass"
          onClick={() => copy(() => navigator.clipboard.writeText(SITE_URL), t.card.linkCopied)}
        >
          <Link aria-hidden="true" className="size-4" />
          {t.card.copyLink}
        </Button>
      </div>
      <button
        type="button"
        onClick={onEditName}
        className="min-h-11 cursor-pointer text-sm underline"
      >
        {t.card.editName}
      </button>
    </>
  );
}

export function BirthCardPreview({ onClose, ...card }: BirthCardProps & { onClose: () => void }) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (name === null) inputRef.current?.focus();
  }, [name]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={t.card.title}
      style={themeToCssVars(WEATHER_THEMES.neutral)}
      onClose={onClose}
      className="m-auto max-h-[96dvh] w-[min(94vw,24rem)] rounded-3xl bg-[#E6F8FF] text-[#0B2A3D] backdrop:bg-[#05131E]/70"
    >
      <div className="flex flex-col items-center gap-3 p-4">
        <div className="flex w-full items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">{name === null ? t.card.nameTitle : t.card.title}</h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.card.close}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {name === null ? (
          <form
            className="flex w-full flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setName(draft.trim());
            }}
          >
            <label htmlFor="card-name" className="text-sm font-medium">
              {t.card.nameLabel}
            </label>
            <input
              ref={inputRef}
              id="card-name"
              value={draft}
              maxLength={40}
              autoComplete="given-name"
              placeholder={t.card.namePlaceholder}
              aria-describedby="card-name-hint"
              onChange={(event) => setDraft(event.target.value)}
              className="field bg-white"
            />
            <p id="card-name-hint" className="text-xs">
              {t.card.nameHint}
            </p>
            <Button type="submit" variant="warm">
              {t.card.create}
            </Button>
            <Button
              variant="glass"
              onClick={() => {
                setDraft("");
                setName("");
              }}
            >
              {t.card.withoutName}
            </Button>
          </form>
        ) : (
          <CardActions {...card} name={name} onEditName={() => setName(null)} />
        )}
      </div>
    </dialog>
  );
}