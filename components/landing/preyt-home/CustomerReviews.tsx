"use client";

export interface PublicTestimonial {
  id: string;
  creatorName: string;
  channelHandle: string;
  subscriberCount: string;
  quote: string;
  isFeatured?: boolean;
}

export function CustomerReviews({
  testimonials,
  heading,
  subheading,
}: {
  onJumpToAudit?: () => void;
  testimonials?: PublicTestimonial[];
  heading?: string;
  subheading?: string;
  rating?: string;
  ratingLabel?: string;
}) {
  const activeReviews =
    testimonials && testimonials.length > 0
      ? testimonials.filter((t) => t.isFeatured !== false && t.quote?.trim())
      : [];

  if (activeReviews.length < 3) {
    return null;
  }

  return (
    <section className="section testimonials" id="reviews">
      <div className="section-heading">
        <h2>{heading || "What creators say"}</h2>
        {subheading && <p>{subheading}</p>}
      </div>
      <div className="review-grid">
        {activeReviews.map((review) => {
          const role = [review.channelHandle, review.subscriberCount].filter(Boolean).join(" · ");
          return (
            <article className="review-card" key={review.id || review.creatorName}>
              <p>“{review.quote}”</p>
              <div>
                <span>{review.creatorName[0] || "C"}</span>
                <b>
                  {review.creatorName}
                  {role && <small>{role}</small>}
                </b>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
