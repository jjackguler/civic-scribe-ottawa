/**
 * The picture beside a story: its own photo when one shows the story's subject (scripts/newsroom/photo.ts)
 * or a picture made for it, else one of our still lifes (topic-images.ts). Never a stock photo that a
 * reader could take for the event, never a publisher's photo, never a recognisable person.
 * WebP at two sizes, so a phone downloads 5 to 40 KB.
 */
import { useLocale } from "@/lib/locale-context";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import { deskOfSummary } from "@/lib/desks";
import { artImage, imageAlt, OURS_CREDIT, photoCaption, photoOf, topicImageFor, topicPhotoUrl, type TopicImage } from "@/lib/topic-images";

export function photoFor(s: Pick<NewsroomSummary, "id" | "topic" | "cover"> & { en: { headline: string; dek?: string; news?: string } }, taken?: Set<string>): TopicImage {
  if (s.cover?.art) return artImage(s.id, s.cover.art);
  const image = topicImageFor(s.en.headline, `${s.en.dek ?? ""} ${s.en.news ?? ""}`, deskOfSummary(s), taken, s.cover?.scene);
  taken?.add(image.id);
  return image;
}

export function Photo({ image, sizes = "(max-width: 900px) 100vw, 50vw", eager = false, className = "" }: { image: TopicImage; sizes?: string; eager?: boolean; className?: string }) {
  const { locale } = useLocale();
  return (
    <img
      src={topicPhotoUrl(image, 960)}
      srcSet={`${topicPhotoUrl(image, 480)} ${image.art ? "500w" : "480w"}, ${topicPhotoUrl(image, 960)} ${image.art ? "1280w" : "960w"}`}
      sizes={sizes}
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

/** What a photo shows, its photographer and licence, linked, as the licences ask; or that we made the picture. */
export function PhotoCredit({ image, className = "" }: { image: TopicImage; className?: string }) {
  const { locale } = useLocale();
  const a = photoOf(image);
  if (!a) return <p className={`lk-cred ${className}`}>{OURS_CREDIT[locale]}</p>;
  return (
    <p className={`lk-cred ${className}`}>
      {photoCaption(a, locale)}{" "}
      <a href={a.page} target="_blank" rel="noopener noreferrer">{a.author}</a>,{" "}
      <a href={a.licenseUrl} target="_blank" rel="noopener noreferrer license">{a.license}</a>
    </p>
  );
}
