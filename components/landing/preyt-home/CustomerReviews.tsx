"use client";

const reviews = [
  [
    "I used to upload unlisted videos just to see how my title looked on my iPhone. preYT checks everything in 20 seconds.",
    "Marcus T.",
    "Tech YouTuber · 210K subs",
  ],
  [
    "It caught that YouTube’s 14:20 time badge was covering the punchline on my thumbnail before we went live. Saved the launch.",
    "Priya K.",
    "Creator & Educator · 95K subs",
  ],
  [
    "Everything is explained in plain English. Even when I hand it to a new thumbnail designer, they know what to fix right away.",
    "Daniel R.",
    "Channel Manager · 6 Channels",
  ],
  [
    "Shortening our hooks to fit the 50-character phone limit lifted our average click-through rate from 4.3% to 6.7%.",
    "Hannah S.",
    "Finance Creator · 340K subs",
  ],
  [
    "The Dark Mode check showed our dark thumbnails were vanishing into YouTube’s background. Brightening the border made a huge difference.",
    "Leo M.",
    "Gaming & Commentary · 180K subs",
  ],
  [
    "Zero login to run a quick check is the best part. I keep preYT open right next to Canva before every single upload.",
    "Elena N.",
    "Solo Creator · 68K subs",
  ],
];

export function CustomerReviews({ onJumpToAudit }: { onJumpToAudit: () => void }) {
  return (
    <section className="section testimonials" id="reviews">
      <div className="section-heading">
        <h2>Why creators check every video in preYT first</h2>
        <p>
          Simple pre-upload checks help your videos earn more clicks from the very first hour they
          go live.
        </p>
      </div>
      <div className="review-grid">
        <article className="rating-card">
          <div>
            <b>
              4.9<small>/5</small>
            </b>
            <span>★★★★★</span>
          </div>
          <div className="rating-avatars">
            <div className="avatar-stack" aria-hidden="true">
              <span>MT</span>
              <span>PK</span>
              <span>HS</span>
              <span>LM</span>
              <em>+82</em>
            </div>
            <p>Rated by solo YouTubers, thumbnail artists, and channel editors</p>
          </div>
          <button type="button" onClick={onJumpToAudit}>
            Run a free check
          </button>
        </article>
        {reviews.map(([quote, name, role]) => (
          <article className="review-card" key={name}>
            <p>“{quote}”</p>
            <div>
              <span>{name[0]}</span>
              <b>
                {name}
                <small>{role}</small>
              </b>
            </div>
          </article>
        ))}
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
