"use client";

import Link from "next/link";
import { useState } from "react";
import { submitApplication } from "@/app/actions";
import { useFormAction } from "@/hooks/useFormAction";
import { FormMessage, Input, Select, SubmitButton, Textarea } from "./Field";
import { Honeypot } from "./Honeypot";

const MAX_PHOTOS = 3;

export function ApplicationForm() {
  const { state, onSubmit, pending } = useFormAction(submitApplication);
  const e = state.errors ?? {};
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string>();

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setPhotoError(undefined);
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) return setPhotoError("You can add up to 3 photos.");
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, room)) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/apply/photo", { method: "POST", body });
        const json = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
        if (!res.ok || !json?.url) {
          setPhotoError(json?.error || "That photo could not be uploaded.");
          break;
        }
        setPhotos((list) => (list.includes(json.url!) || list.length >= MAX_PHOTOS ? list : [...list, json.url!]));
      }
    } catch {
      setPhotoError("That photo could not be uploaded.");
    } finally {
      setUploading(false);
    }
  };

  if (state.status === "success") {
    return (
      <div className="flex min-h-96 flex-col justify-center gap-5">
        <p className="eyebrow text-clay">Application received</p>
        <p className="font-display text-3xl leading-tight">Great — we can&apos;t wait to get to know you.</p>
        <p className="max-w-md text-stone">{state.message}</p>
        <Link href="/models" className="link-underline w-fit text-sm font-semibold">
          Meanwhile, explore our board
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-14" noValidate>
      <Honeypot />
      <fieldset className="grid gap-8 sm:grid-cols-2">
        <legend className="font-display mb-8 text-3xl">
          <span className="mr-3 text-stone">01</span>Personal details
        </legend>
        <Input label="First name" name="firstName" autoComplete="given-name" error={e.firstName} />
        <Input label="Last name" name="lastName" autoComplete="family-name" error={e.lastName} />
        <Input label="Email" name="email" type="email" autoComplete="email" error={e.email} />
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+44" error={e.phone} />
        <Input label="Date of birth" name="birthDate" type="date" error={e.birthDate} />
        <Select label="Gender" name="gender" defaultValue="" error={e.gender}>
          <option value="" disabled>
            Select
          </option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="nonbinary">Non-binary</option>
        </Select>
      </fieldset>

      <fieldset className="grid gap-8 sm:grid-cols-2">
        <legend className="font-display mb-8 text-3xl">
          <span className="mr-3 text-stone">02</span>Profile
        </legend>
        <Input label="Height (cm)" name="height" type="number" inputMode="numeric" min={90} max={220} error={e.height} />
        <Input label="City" name="city" autoComplete="address-level2" error={e.city} />
        <Input label="Instagram (optional)" name="instagram" placeholder="@username" className="sm:col-span-2" />
        <Textarea
          label="Tell us about yourself (optional)"
          name="message"
          placeholder="Your experience, hobbies, why you want to model..."
          className="sm:col-span-2"
        />
        <div className="sm:col-span-2">
          <input type="hidden" name="photos" value={JSON.stringify(photos)} />
          <p className="text-[11px] font-semibold tracking-[0.2em] text-stone uppercase">Photos</p>
          <p className="mt-2 text-sm text-stone">One to three natural photos: a headshot, a profile and a full-length shot. JPG, PNG or WebP, up to 8 MB each.</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {photos.map((url) => (
              <li key={url} className="relative size-24 overflow-hidden border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos((list) => list.filter((item) => item !== url))}
                  className="absolute top-1 right-1 bg-ink/80 px-1.5 text-[10px] font-semibold text-paper"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {photos.length < MAX_PHOTOS && (
            <label className="mt-4 inline-flex h-11 cursor-pointer items-center border border-dashed border-ink/30 px-4 text-sm font-semibold hover:border-ink">
              {uploading ? "Uploading…" : "Add photos"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="sr-only"
                disabled={uploading || pending}
                onChange={(event) => {
                  void addPhotos(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          )}
          {(photoError || e.photos) && <p className="mt-2 text-xs text-clay">{photoError || e.photos}</p>}
        </div>
      </fieldset>

      <div className="space-y-6">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 accent-ink" />
          <span className={e.consent ? "text-clay" : "text-stone"}>
            I consent to my personal data being processed for the purpose of reviewing my application. If I am under
            18, I have my parent or guardian&apos;s permission.
          </span>
        </label>
        <FormMessage status={state.status} message={state.message} />
        <SubmitButton pending={pending}>Submit application</SubmitButton>
      </div>
    </form>
  );
}
