/**
 * A picture beside every story. Newer stories bring their own, drawn in code for that story
 * (src/editions/pictures.ts); the others get a real photo, picked from our licensed topic library by the story's
 * own words (topic-images.ts), never a publisher's photo, never a recognisable person.
 * WebP at two sizes, so a phone downloads 5 to 100 KB.
 */
import { useLocale } from "@/lib/locale-context";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import { deskOfSummary } from "@/lib/desks";
import { DRAWN_CREDIT, drawnImage, imageAlt, topicImageFor, topicPhotoUrl, type TopicImage } from "@/lib/topic-images";

export function photoFor(s: Pick<NewsroomSummary, "id" | "topic" | "cover"> & { en: { headline: string; dek?: string; news?: string } }, taken?: Set<string>): TopicImage {
  if (s.cover?.picture) return drawnImage(s.id, s.cover.picture);
  const image = topicImageFor(s.en.headline, `${s.en.dek ?? ""} ${s.en.news ?? ""}`, deskOfSummary(s), taken);
  taken?.add(image.id);
  return image;
}

export function Photo({ image, sizes = "(max-width: 900px) 100vw, 50vw", eager = false, className = "" }: { image: TopicImage; sizes?: string; eager?: boolean; className?: string }) {
  const { locale } = useLocale();
  return (
    <img
      src={topicPhotoUrl(image, 960)}
      srcSet={image.drawn ? undefined : `${topicPhotoUrl(image, 480)} 480w, ${topicPhotoUrl(image, 960)} 960w`}
      sizes={image.drawn ? undefined : sizes}
      alt={imageAlt(image, locale)}
      width={960}
      height={540}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

/** Photographer and licence, linked, as the licences ask; or that we drew it. */
export function PhotoCredit({ image, className = "" }: { image: TopicImage; className?: string }) {
  const { locale } = useLocale();
  if (image.drawn) return <p className={`lk-cred ${className}`}>{DRAWN_CREDIT[locale]}</p>;
  return (
    <p className={`lk-cred ${className}`}>
      {locale === "fr" ? "Photo d'illustration : " : "Illustrative photo: "}
      <a href={image.page} target="_blank" rel="noopener noreferrer">{image.author}</a>,{" "}
      <a href={image.licenseUrl} target="_blank" rel="noopener noreferrer license">{image.license}</a>
    </p>
  );
}
