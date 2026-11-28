"use client";

export interface PublicTestimonial {
  id: string;
  creatorName: string;
  channelHandle: string;
  subscriberCount: string;
  quote: string;
  isFeatured?: boolean;
}

const fallbackReviews: PublicTestimonial[] = [
  {
    id: "test-01",
    creatorName: "Marcus T.",
    channelHandle: "Tech YouTuber",
    subscriberCount: "210K subs",
    quote:
      "I used to upload unlisted videos just to see how my title looked on my iPhone. preYT checks everything in 20 seconds.",
  },
  {
    id: "test-02",
    creatorName: "Priya K.",
    channelHandle: "Creator & Educator",
    subscriberCount: "95K subs",
    quote:
      "It caught that YouTube’s 14:20 time badge was covering the punchline on my thumbnail before we went live. Saved the launch.",
  },
  {
    id: "test-03",
    creatorName: "Daniel R.",
    channelHandle: "Channel Manager",
    subscriberCount: "6 Channels",
    quote:
      "Everything is explained in plain English. Even when I hand it to a new thumbnail designer, they know what to fix right away.",
  },
  {
    id: "test-04",
    creatorName: "Hannah S.",
    channelHandle: "Finance Creator",
    subscriberCount: "340K subs",
    quote:
      "Shortening our hooks to fit the 50-character phone limit lifted our average click-through rate from 4.3% to 6.7%.",
  },
  {
    id: "test-05",
    creatorName: "Leo M.",
    channelHandle: "Gaming & Commentary",
    subscriberCount: "180K subs",
    quote:
      "The Dark Mode check showed our dark thumbnails were vanishing into YouTube’s background. Brightening the border made a huge difference.",
  },
  {
    id: "test-06",
    creatorName: "Elena N.",
    channelHandle: "Solo Creator",
    subscriberCount: "68K subs",
    quote:
      "Zero login to run a quick check is the best part. I keep preYT open right next to Canva before every single upload.",
  },
];

export function CustomerReviews({
  onJumpToAudit,
  testimonials,
  heading,
  subheading,
  rating,
  ratingLabel,
}: {
  onJumpToAudit: () => void;
  testimonials?: PublicTestimonial[];
  heading?: string;
  subheading?: string;
  rating?: string;
  ratingLabel?: string;
}) {
  const activeReviews =
    testimonials && testimonials.length > 0
      ? testimonials.filter((t) => t.isFeatured !== false)
      : fallbackReviews;

  return (
    <section className="section testimonials" id="reviews">
      <div className="section-heading">
        <h2>{heading || "Why creators check every video in preYT first"}</h2>
        <p>
          {subheading ||
            "Simple pre-upload checks help your videos earn more clicks from the very first hour they go live."}
        </p>
      </div>
      <div className="review-grid">
        <article className="rating-card">
          <div>
            <b>
              {rating || "4.9"}
              <small>/5</small>
            </b>
            <span>★★★★★</span>
          </div>
          <div className="rating-avatars">
            <div className="avatar-stack" aria-hidden="true">
              {activeReviews.slice(0, 4).map((r) => (
                <span key={r.id}>
                  {r.creatorName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              ))}
              <em>+82</em>
            </div>
            <p>{ratingLabel || "Rated by solo YouTubers, thumbnail artists, and channel editors"}</p>
          </div>
          <button type="button" onClick={onJumpToAudit}>
            Run a free check
          </button>
        </article>
        {activeReviews.map((review) => {
          const role = [review.channelHandle, review.subscriberCount].filter(Boolean).join(" · ");
          return (
            <article className="review-card" key={review.id || review.creatorName}>
              <p>“{review.quote}”</p>
              <div>
                <span>{review.creatorName[0] || "C"}</span>
                <b>
                  {review.creatorName}
                  <small>{role}</small>
                </b>
              </div>
            </article>
          );
        })}
        <article className="stat-card red">
          <b className="tabular-nums">70%+</b>
          <p>Of YouTube views come from phones where long titles get cut off</p>
        </article>
        <article className="stat-card">
          <b className="tabular-nums">30 sec</b>
          <p>To check your title &amp; thumbnail — zero login required</p>
        </article>
      </div>
    </section>
  );
}
