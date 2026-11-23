## Does the Duration Badge Change Thumbnail Design?

Yes, in one specific way: it occupies the bottom-right corner of your image, and it gets wider as the video gets longer. If you design that corner as if it were empty, part of your thumbnail is being covered on every surface that shows the badge.

It is a small constraint with a disproportionate effect, because the bottom-right is exactly where people put a final word, a logo, or a reaction element.

## Where Does the Badge Appear?

The badge is drawn by YouTube's interface, not baked into your file. It sits in the lower-right of the thumbnail on most feed and search surfaces, showing the runtime as minutes and seconds, or hours and minutes for long videos.

Because it is interface, it is not part of your 1280 by 720 file. You will never see it in your editor, and it will not appear in a raw image preview. That is why it catches people out: the design looks complete until it is displayed in a feed.

The badge also varies by surface. A phone card and a desktop card are different sizes, so the badge covers a different proportion of the image even though the design is the same.

## How Much Space Does It Take?

Enough to matter. A short runtime is a compact label; an hour-long video needs more characters, and the badge grows to fit. The exact footprint depends on the surface and the text size, so the practical approach is to reserve a margin rather than measure pixels.

A useful heuristic is to treat the bottom-right eighth of the frame as occupied. Keep essential text out of it, and keep anything that must be read — a number, a label, a word — at least one badge-width away from the corner.

## What Should Go in the Bottom-Right?

Background, or something expendable. A gradient, a texture, part of the subject's body, a decorative shape. If the badge covers it, nothing is lost.

What should not go there:

- The last word of a text block.
- A number that carries meaning, like a price or a count.
- A logo or channel mark.
- A face's key feature, if the crop puts it low.
- An arrow or pointer aimed at something in that corner.

The failure is obvious when it happens: a half-covered word reads as a rendering bug, and viewers interpret that as carelessness.

## How Do You Check the Corner Before Publishing?

Put the thumbnail into a feed preview at phone width and look at the lower-right. That is the only reliable check, because the badge is drawn by the interface.

[[tool:public-feed-previewer|Preview the card with the badge in place]]

The previewer shows the thumbnail inside a feed card with the interface elements in position, so you can see what the badge covers before you upload. It is a faster loop than publishing and checking afterwards, especially for a design you plan to reuse.

If the preview is not available, a rough manual check works: draw a rectangle about the width of a runtime label in the bottom-right corner and see whether it lands on anything important.

## Does the Badge Affect Click-Through Rate?

Not directly. It affects legibility, and legibility affects whether the thumbnail communicates. A covered word is a small loss, but the same mistake repeated across a catalogue makes a channel look sloppy.

There is a subtler effect: the badge communicates commitment. A viewer who sees a two-minute runtime and a twenty-minute runtime makes different decisions about whether to click. That is not something your design controls, but it is a reason not to hide the badge or design around it as if it were an enemy.

## Should You Design a Different Thumbnail for Long Videos?

Not a different thumbnail, but a different corner treatment. Long videos have wider badges, so the reserved margin should be larger. Short videos can afford a little more density in that area.

If you use a template, consider two variants: one with a wider bottom-right margin for long-form, one tighter for short-form. That is cheaper than fixing individual thumbnails after the fact.

## Frequently Asked Questions

### Is the duration badge part of my thumbnail file?

No. YouTube draws it in the interface. Your file should still account for it, but you cannot control its appearance.

### Does the badge appear on every surface?

It appears on most feed and search cards, but not everywhere — embedded players and some shelves show it differently. Design for the surfaces where it does appear.

### How big should the bottom-right margin be?

Wide enough to clear a runtime label at phone size. The exact size varies, so treat it as a zone rather than a measurement and check in a preview.

### Can I put my logo in the bottom-right?

You can, but it will be partly covered on most surfaces. If the logo matters, move it to a corner the interface leaves alone, or place it higher in the frame.

### Does the badge hurt minimal thumbnails more?

It is more noticeable on a clean image because there is less visual noise to hide it. That is a reason to keep the corner clear, not a reason to avoid minimal design.
