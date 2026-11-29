import Image from "next/image";
import Link from "next/link";
import { PlayIcon } from "@/components/icons";
import EpisodePlayButton from "@/components/episode-play-button";
import {
  THEME_IMAGES,
  formatDuration,
  formatDate,
  formatEventWhen,
} from "@/lib/content";
import {
  getRecordings,
  getArticles,
  getCollections,
  getEvents,
} from "@/lib/sanity-queries";
import ThemeChips from "@/components/theme-chips";

export const instant = false;
import { SHOP_URL } from "@/lib/site";
import JsonLd from "@/components/json-ld";
import { SITE_DESCRIPTION, breadcrumbLd, graph, pageMeta, podcastSeriesLd } from "@/lib/seo";

/* The home page is the one route whose title must NOT take the layout's
   "%s · Floks Speaks" template — through it this would read
   "Floks Speaks · … · Floks Speaks". absoluteTitle opts out. */
export const metadata = pageMeta({
  title: "Floks Speaks · Christ-centred spoken word from Felix Lokko",
  absoluteTitle: true,
  description: SITE_DESCRIPTION,
  path: "/",
  image: "/og/og-default.jpg",
  imageAlt: "Floks Speaks — Jesus Reigns",
});

/* ============================================================================
   HOME — Phase 5: wired to Sanity CMS

   Featured track and curated collections come from the Homepage singleton.
   Recordings come from the audioTrack documents.
   ========================================================================= */

export default async function Home() {
  const [recordings, articles, collections, events] = await Promise.all([
    getRecordings(),
    getArticles(),
    getCollections(),
    getEvents(),
  ]);

  /* Already split around today by getEvents, which does it on its own cache
     cadence rather than from the render body. */
  const { upcoming: upcomingEvents, past: pastEvents } = events;

  /* Always the newest published recording. There used to be a
     `featuredTrack` reference on the Homepage singleton that took priority
     over this, so the hero could be pinned to one piece by hand. It was
     removed: a pin that overrides the running order looks identical to a
     caching bug from the outside, and it silently stops the hero moving
     when a new episode goes out — on a site whose whole point is the
     newest piece. Recordings arrive sorted newest-first.
     Removed from the studio schema too, so the field cannot be set. */
  const featured = recordings[0];

  // Latest three by publish date (recordings already sorted newest-first)
  /* The hero opens on the featured piece, so Latest starts after it rather
     than repeating it one scroll later. Without the filter the newest
     recording is usually both, and it appeared twice on one page. */
  const latest = recordings.filter((r) => r._id !== featured?._id).slice(0, 3);

  /* Themes come from the collection documents, filtered to the standing
     threads. Documents predating the `kind` field read as themes. If Sanity
     has none yet, fall back to the four names the design was built around so
     the section never renders empty. */
  const themeChips = collections
    .filter((c) => c.kind !== "collection" && c.kind !== "blog")
    .map((c) => ({ name: c.title, accentColor: c.accentColor }));
  const chips =
    themeChips.length > 0
      ? themeChips
      : Object.keys(THEME_IMAGES).map((name) => ({ name, accentColor: null }));

  return (
    <>
      {/* The show itself. Organization, Person and WebSite come from the
          layout; this adds the series those nodes refer to, with its
          episodes, so a rich result can name the podcast from the home
          page rather than only from /listen. */}
      <JsonLd
        data={graph(
          podcastSeriesLd(recordings),
          breadcrumbLd([{ name: "Home", path: "/" }]),
        )}
      />
    <section className="hero relative flex items-center overflow-hidden border-b border-hairline">
      <div className="absolute inset-0">
        <Image
          src="/images/home-hero-studio.webp"
          alt="Felix Lokko at a studio microphone in a mudcloth-print tee, hands open mid-phrase, under warm amber light"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="hero-img object-cover"
        />
        <div className="hero-scrim absolute inset-0" />
      </div>

      <span className="hero-spine" aria-hidden="true">
        Jesus Reigns
      </span>

      <div className="relative z-10 mx-auto w-full max-w-site px-(--spacing-gut) py-(--hero-pad)">
        <div className="hero-copy relative">
          <p className="mb-4 text-eyebrow font-semibold uppercase tracking-[0.16em] text-amber">
            Christ-centred spoken word
          </p>

          <h1 className="font-display text-hero font-bold leading-[1.04] tracking-[-0.032em]">
            Words That Speak.
            <br />
            <span className="text-amber">Truth That Transforms.</span>
          </h1>

          <p className="mt-6 mb-7 max-w-[44ch] text-lede leading-[1.7] text-ivory/86">
            Experience spoken word rooted in faith, rhythm, and everyday life.
            Powerful expressions that reveal Jesus and inspire transformation.
          </p>

          {/* One action, not three of equal weight. The hero used to offer
              Explore and Meet Felix as twin pills, so the most direct thing a
              visitor could do — hear a piece — was not on offer at all. The
              amber pill now starts the featured recording in the persistent
              player, Explore steps down to an outline, and Meet Felix steps
              down again to a text link. The piece is named on the button,
              because "Play" alone asks the reader to take a chance. */}
          {featured?.audioUrl ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3.5">
                <EpisodePlayButton
                  recording={featured}
                  variant="pill"
                  label={`Play \u201C${featured.title}\u201D`}
                />
                <Link
                  href="/listen"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-edge-ghost-dark px-[30px] text-[0.9375rem] font-semibold text-ivory no-underline transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ivory"
                >
                  Explore Spoken Word
                </Link>
              </div>

              {/* Track facts only. Meet Felix used to sit at the end of this
                  row, which made a navigation link look like a fourth piece
                  of metadata: it inherited the muted colour, and on a phone it
                  wrapped onto its own line behind an orphaned separator. The
                  two are different kinds of thing and no longer share a row. */}
              <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.875rem] text-ivory/70">
                <span className="font-semibold uppercase tracking-[0.12em] text-amber">
                  Featured
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>{featured.theme}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{formatDuration(featured.durationSec)}</span>
              </p>

              {/* Tertiary, but legible. Full-strength ivory on an amber rule
                  rather than dimmed text on a dim rule, and tall enough to be
                  a comfortable tap target. */}
              <Link
                href="/about"
                className="group inline-flex min-h-[44px] items-center gap-2 self-start text-[0.9375rem] font-semibold text-ivory no-underline"
              >
                <span className="border-b border-amber/60 pb-1 transition-colors group-hover:border-amber">
                  Meet Felix
                </span>
                <span
                  aria-hidden="true"
                  className="text-amber transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </Link>
            </div>
          ) : (
            /* No featured audio yet. Rather than show a dead play button, the
               hero falls back to the pair it had before. */
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/listen"
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-amber px-[30px] text-[0.9375rem] font-semibold text-midnight no-underline transition-[background,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#F7BD6E]"
              >
                <PlayIcon className="h-[15px] w-[13px] fill-midnight" />
                Explore Spoken Word
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-edge-ghost-dark px-[30px] text-[0.9375rem] font-semibold text-ivory no-underline transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ivory"
              >
                Meet Felix
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>

    {/* 02 FEATURED — removed.
        It showed the featured piece with its art, theme, summary and a play
        pill. The hero now opens on exactly that piece and plays it, so the
        page was introducing the same recording twice within one screen of
        itself, and a third time in Latest below. "Start here" is the hero's
        job now. The id="listen" anchor it carried moves to Latest; nothing
        linked to it. */}

    {/* 03 LATEST */}
    {latest.length > 0 && (
    <section id="listen" className="border-b border-hairline">
      <div className="mx-auto w-full max-w-site px-(--spacing-gut) py-14">
        <div className="mb-9 flex flex-wrap items-baseline justify-between gap-[18px]">
          <h2 className="font-display text-h2 font-semibold">Latest releases</h2>
          <Link href="/listen" className="text-[0.875rem] text-amber">
            View all &rarr;
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((r) => (
            <article
              key={r._id}
              className="group relative rounded-2xl border border-hairline bg-charcoal p-4 shadow-[0_2px_8px_rgba(0,0,0,.28)] transition-colors duration-200 hover:border-amber/55 has-[a:focus-visible]:border-amber"
            >
              {r.coverImageUrl && (
              <Image
                src={r.coverImageUrl}
                alt=""
                width={640}
                height={640}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                className="mb-4 aspect-square w-full rounded-xl object-cover"
              />
              )}
              <p className="mb-2 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-lilac">
                {r.theme}
              </p>
              {/* The title used to point at /listen, because the piece had
                  no page of its own to point at. It does now, and the link
                  stretches over the whole card: its ::after covers the art,
                  the meta and the padding, so anywhere that is not the play
                  button opens the piece. */}
              <h3 className="font-display mb-3 text-[1.125rem] font-semibold leading-[1.3]">
                <Link
                  href={`/listen/${r.slug}`}
                  className="text-ivory no-underline transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-amber focus-visible:outline-none"
                >
                  {r.title}
                </Link>
              </h3>
              <div className="flex items-center gap-3">
                {/* The three latest, in the order shown. The featured pill
                    above stays a one-off: it is a highlight, not a list. */}
                <span className="relative z-10">
                  <EpisodePlayButton recording={r} variant="icon" queue={latest} />
                </span>
                <span className="text-[0.8125rem] text-ivory/66">
                  {formatDuration(r.durationSec)} &middot;{" "}
                  {formatDate(r.publishedAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
    )}

    {/* 04 MEET THE VOICE */}
    <section
      id="about"
      className="border-b border-hairline bg-linear-to-b from-midnight to-[#16161d]"
    >
      <div className="mx-auto flex w-full max-w-site flex-wrap items-center gap-10 px-(--spacing-gut) py-16">
        <div className="min-w-[260px] flex-[0_1_420px]">
          <Image
            src="/images/portrait-felix.jpg"
            alt="Felix Lokko, photographed in a mudcloth-print jacket"
            width={840}
            height={1050}
            sizes="(max-width: 780px) 100vw, 420px"
            className="aspect-4/5 w-full rounded-2xl border border-hairline object-cover"
            style={{ objectPosition: "50% 26%" }}
          />
        </div>
        <div className="min-w-0 flex-[1_1_420px]">
          <p className="mb-4 text-eyebrow font-semibold uppercase tracking-[0.16em] text-amber">
            Meet the Voice
          </p>
          <h2 className="font-display mb-7 text-h2 font-semibold">
            Felix Lokko
          </h2>
          <blockquote className="font-editorial mb-7 text-[clamp(1.4rem,2.4vw,1.8rem)] italic leading-[1.4]">
            Words that people can not only hear, but feel and carry with them.
          </blockquote>
          <p className="mb-7 text-lede leading-[1.7] text-ivory/86">
            For Felix, spoken word is more than poetry. It is a gift from the
            Holy Spirit, and a vessel to draw hearts to Christ. The name carries
            that. <strong className="font-semibold text-ivory">F</strong> for
            Felix, <strong className="font-semibold text-ivory">Lok</strong> for
            Lokko, <strong className="font-semibold text-ivory">S</strong> for
            the Holy Spirit. Since September 2021 he has ministered in churches,
            youth camps, schools and campuses across Ghana. He turns faith,
            experience and conviction into words people carry with them.
          </p>
          <Link
            href="/about"
            className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-edge-ghost-dark px-[30px] text-[0.9375rem] font-semibold text-ivory no-underline transition-colors duration-200 hover:border-ivory"
          >
            Read the full story
          </Link>
        </div>
      </div>
    </section>

    {/* 05 SCRIPTURE */}
    <section className="border-b border-hairline bg-charcoal">
      {/* Padding was clamp(56,8vw,96) top and bottom, which on a wide screen
          put nearly 200px of empty charcoal around six lines of verse. The
          quote still needs room to breathe — it is a pause between sections —
          but half as much of it. */}
      <div className="mx-auto w-full max-w-[56ch] px-(--spacing-gut) py-[clamp(36px,4.5vw,56px)] text-center">
        <blockquote className="font-editorial text-[clamp(1.25rem,2.4vw,1.65rem)] italic leading-[1.55] text-ivory/90">
          &ldquo;Therefore God also has highly exalted Him and given Him the
          name which is above every name, that at the name of Jesus every knee
          should bow, of those in heaven, and of those on earth, and of those
          under the earth, and that every tongue should confess that Jesus
          Christ is Lord, to the glory of God the Father.&rdquo;
        </blockquote>
        <cite className="font-ui mt-5 block text-[0.8125rem] uppercase not-italic tracking-[0.12em] text-amber">
          Philippians 2:9&ndash;11, NKJV
        </cite>
      </div>
    </section>

    {/* 06 THEMES */}
    <section className="border-b border-hairline">
      <div className="mx-auto w-full max-w-site px-(--spacing-gut) py-14">
        <h2 className="font-display text-h2 font-semibold">Explore by theme</h2>
        <p className="mb-7 mt-4 max-w-[54ch] text-[1.0625rem] text-ivory/66">
          The threads running through the work. Each one opens the pieces that
          belong to it.
        </p>
        <ThemeChips themes={chips} />
      </div>
    </section>

    {/* 06 BLOG */}
    <section id="blog" className="bg-ivory text-midnight">
      <div className="mx-auto w-full max-w-site px-(--spacing-gut) py-[clamp(48px,6vw,80px)]">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-[18px]">
          <div className="min-w-0 flex-[1_1_420px]">
            <p className="mb-4 text-eyebrow font-semibold uppercase tracking-[0.16em] text-amber-ink">
              From the blog
            </p>
            <h2 className="font-editorial mb-3 text-h2-ed">
              Writing between the recordings.
            </h2>
            <p className="m-0 max-w-[54ch] text-[1.0625rem] text-midnight/70">
              Notes on craft, faith, and the things that end up becoming poems.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-edge-ink px-[30px] text-[0.9375rem] font-semibold text-midnight no-underline transition-colors duration-200 hover:border-midnight"
          >
            Visit the blog
          </Link>
        </div>

        {articles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <article
                key={a._id}
                className="rounded-2xl border border-hairline-ink bg-white/45 p-6 transition-colors duration-200 hover:border-amber-deep/40"
              >
                <span className="rounded-full border border-lilac-deep px-3 py-[6px] text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-lilac-ink">
                  {a.category}
                </span>
                <h3 className="font-editorial mt-4 mb-3 text-[1.25rem] leading-[1.22]">
                  <Link href={`/blog/${a.slug}`} className="text-midnight no-underline">
                    {a.title}
                  </Link>
                </h3>
                <p className="mb-4 text-[0.9375rem] leading-[1.65] text-midnight/70">
                  {a.excerpt}
                </p>
                <span className="text-[0.8125rem] text-midnight/60">
                  {formatDate(a.publishedAt)} &middot; {a.readMins} min read
                </span>
              </article>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[1.0625rem] text-midnight/60">
            The first piece is being written. It will appear here when it does.
          </p>
        )}
      </div>
    </section>

    {/* 07 EVENTS
        The section used to be a dashed box reading "No dates in the diary
        right now", permanently, because nothing here ever read the events
        from Sanity. A placeholder that can never fill itself is worse than
        no section: it tells every visitor the diary is empty.

        It now renders only when there is something real to show, and it
        disappears again on its own when there is not. Publishing an event in
        the Studio with "Show on site" ticked is the whole of the work.

        Past dates count. A reader deciding whether to book someone wants to
        see where he has already been, and an artist with a year of
        appearances behind him should not look like one with none. */}
    {(upcomingEvents.length > 0 || pastEvents.length > 0) && (
    <section className="border-b border-hairline">
      <div className="mx-auto w-full max-w-site px-(--spacing-gut) py-14">
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-display text-h2 font-semibold">
            Events &amp; appearances
          </h2>
          <Link href="/contact" className="text-[0.875rem] text-amber">
            Book Floks &rarr;
          </Link>
        </div>

        {upcomingEvents.length > 0 && (
          <ul className="m-0 mb-10 grid list-none gap-4 p-0 last:mb-0 sm:grid-cols-2">
            {upcomingEvents.map((e) => (
              <li
                key={e._id}
                className="rounded-2xl border border-amber/35 bg-charcoal p-6"
              >
                <p className="m-0 mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-amber">
                  {formatEventWhen(e.date, e.startTime, e.endTime)}
                </p>
                <h3 className="font-display m-0 mb-1.5 text-[1.1875rem] font-semibold">
                  {e.title}
                </h3>
                {(e.venue || e.location) && (
                  <p className="m-0 text-[0.9375rem] text-ivory/72">
                    {[e.venue, e.location].filter(Boolean).join(", ")}
                  </p>
                )}
                {e.description && (
                  <p className="m-0 mt-3 text-[0.9375rem] leading-[1.6] text-ivory/70">
                    {e.description}
                  </p>
                )}
                {e.bookingUrl && (
                  <a
                    href={e.bookingUrl}
                    target="_blank"
                    rel="noopener"
                    className="mt-4 inline-flex min-h-[44px] items-center text-[0.9375rem] font-semibold text-amber no-underline"
                  >
                    Details and tickets &rarr;
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}

        {pastEvents.length > 0 && (
          <>
            <p className="mb-4 text-eyebrow font-semibold uppercase tracking-[0.16em] text-ivory/55">
              Previously
            </p>
            {/* Quieter than the upcoming cards on purpose: a record of where
                he has been, not a call to go somewhere. */}
            <ul className="m-0 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
              {pastEvents.map((e) => (
                <li
                  key={e._id}
                  className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-hairline py-3 text-[0.9375rem]"
                >
                  {/* Date only here. On an upcoming card the time is what a
                      reader needs in order to turn up; on something already
                      done it is trivia, and a clock range would crowd a row
                      that has to hold a title and a venue too. */}
                  <span className="tabular-nums text-ivory/55">
                    {formatDate(e.date)}
                  </span>
                  <span className="font-semibold text-ivory/85">{e.title}</span>
                  {(e.venue || e.location) && (
                    <span className="text-ivory/55">
                      {[e.venue, e.location].filter(Boolean).join(", ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
    )}

    {/* 08 WEAR THE MESSAGE */}
    <section
      aria-labelledby="merch-h"
      className="border-b border-hairline bg-midnight bg-[radial-gradient(60%_80%_at_12%_50%,rgba(242,163,58,.10),transparent_70%)]"
    >
      <div className="mx-auto w-full max-w-site px-(--spacing-gut) py-16">
        <div className="grid items-center gap-[clamp(28px,5vw,60px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <p className="mb-4 text-eyebrow font-semibold uppercase tracking-[0.16em] text-amber">
              Wear the message
            </p>
            <h2 id="merch-h" className="font-editorial mb-5 text-h2-ed">
              Jesus Reigns, <em className="italic text-amber">worn out loud.</em>
            </h2>
            <p className="mb-7 text-lede leading-[1.7] text-ivory/86">
              Two shirts so far. The Floks Speaks lockup, and Ebi Jesus Wey Dey
              Rule with Revelation 17:14 set beneath it. Both carry a band of
              Ghanaian print at the sleeve. Orders go through WhatsApp for now,
              so you can ask about sizes before you buy.
            </p>
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-amber px-[30px] text-[0.9375rem] font-semibold text-midnight no-underline"
            >
              Shop the Collection
            </a>
          </div>
          <div className="grid grid-cols-2 gap-[clamp(10px,1.6vw,16px)]">
            {[
              [
                "merch-floks.jpg",
                "Felix wearing the Floks Speaks branded shirt with Ghanaian print sleeve band",
              ],
              [
                "merch-ebi-pair.jpg",
                "Two people wearing the Ebi Jesus Wey Dey Rule shirt in front of a JESUS sign",
              ],
              [
                "merch-ebi-shades.jpg",
                "Young man in shades wearing the Ebi Jesus Wey Dey Rule shirt",
              ],
              [
                "merch-ebi-street.jpg",
                "Felix in a yellow shirt with his portrait printed on it",
              ],
            ].map(([file, alt]) => (
              <Image
                key={file}
                src={`/images/${file}`}
                alt={alt}
                width={600}
                height={750}
                loading="lazy"
                sizes="(max-width: 1024px) 50vw, 300px"
                className="aspect-4/5 w-full rounded-[14px] border border-hairline object-cover shadow-[0_12px_30px_rgba(0,0,0,.4)]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
