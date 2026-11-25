## Do Your Thumbnails Work for Colour-Blind Viewers?

Usually not as well as creators assume, because most thumbnails are designed on the assumption that colour differences are obvious. For a meaningful share of viewers, some of those differences are not there at all — and the parts of the card that depend on them stop working.

The useful part is that the fix for colour-blind viewers is the same fix that helps everyone: do not let hue carry meaning on its own. Use lightness, shape, and position instead, and keep your colours as decoration rather than information.

## Which Colour Differences Fail?

Human colour vision varies, and the variations cluster around specific axes. The one that matters most for thumbnail design is the red–green axis: to some viewers, certain reds and greens look like the same muddy tone.

That has a direct consequence for the most common thumbnail habits:

- **A red arrow on a green background** can become an invisible arrow.
- **Red text on a dark photograph** can lose its edge entirely.
- **A "bad" item in red and a "good" item in green** can look like two identical items.
- **A highlighted region in a saturated colour** can read as a slightly different grey rather than a highlight.

None of these are exotic. They are the default vocabulary of YouTube packaging.

## Why Do These Fail Beyond Colour-Blindness?

The same weaknesses show up for everyone in conditions that are normal on YouTube:

**Compression.** Thumbnails are re-encoded and shrunk. Saturated colour differences survive worse than luminance differences.

**Small size.** At feed size, the eye has less spatial resolution to separate two similar tones.

**Speed.** A viewer scrolling is not comparing colours carefully. They register whether something stands out, and "stands out" is mostly a lightness judgement.

So designing for reduced colour perception is not a niche accommodation. It is designing for the actual viewing conditions.

## What Should Carry the Meaning Instead?

Luminance, shape, and position — in that order.

**Luminance.** A dark subject on a light background, or the reverse, stays separable in any colour vision. This is the single most reliable separator, and it is what the contrast measurements in a thumbnail check are actually reporting.

**Shape.** A circle, an arrow, a cross, a frame. Shape survives desaturation and compression, and it reads at small size when the shape is simple.

**Position.** If two things are being compared, put them in fixed positions — left and right, before and after. The viewer learns the layout in one glance, and it works without any colour coding.

Text labels are the bluntest and most reliable option: if the card says "before" and "after", the colour never had to do the work.

## How Do You Test a Thumbnail for This?

Desaturate it to greyscale and look at it at feed size. That is the whole test, and it is close to what a red–green viewer sees.

If the composition still reads — the subject is clear, the text is legible, the comparison is obvious — the design does not depend on hue. If parts vanish, they were relying on colour.

Then check the numbers, because "looks fine in greyscale" is a judgement and luminance is measurable.

[[tool:thumbnail-analyzer|Check contrast and luminance without the colour]]

The analyzer reports contrast and average luminance, which is the measurement behind whether a card survives desaturation and compression. A composition with strong luminance separation will still read in greyscale; one that only separates by hue will not.

## Does This Mean Avoiding Colour?

No. Colour is one of the strongest tools you have for making a card feel alive, and a channel's palette is a recognition cue.

The rule is about load-bearing colour: colour can be decoration, emphasis, or brand. It should not be the only thing distinguishing two elements that need distinguishing. Add a shape or a lighter/darker value, and the colour becomes an enhancement rather than a dependency.

## Does This Affect Text More Than Imagery?

Text is where it usually breaks first, because text is small and thin.

Red text on a dark background is the classic failure: the red is darker than it looks on a bright monitor, and at small size it loses its edges against the shadow. Yellow or white text on the same background survives, not because those colours are better but because their luminance is higher.

The same applies to outlines. A thin coloured outline around text helps only if it is lighter or darker than both the text and the background. An outline in a similar tone adds visual noise and no separation.

## Should This Change How You Judge a "Good" Thumbnail?

It changes the order of checks. Instead of asking "does it pop?" ask "does it still read when the colour is gone?"

That question catches the failures that a monitor and a good mood will hide: the arrow that is only visible in colour, the comparison that relies on red versus green, the text that is technically present and practically invisible. If the card passes it, adding colour back is a bonus rather than a rescue.

## Frequently Asked Questions

### How common is colour blindness?

Estimates vary by population and by type, and quoting one number for all audiences is misleading. The practical point is that it is common enough to design for.

### Should I avoid red and green in thumbnails?

No. Avoid making red or green the only difference between two things that must be told apart.

### Does a greyscale check replace a contrast check?

They overlap. Greyscale shows you what a reduced-colour viewer sees; the contrast measurement tells you whether the separation is strong enough at small size. Do both.

### Is this only about accessibility?

No. The same design survives compression, small renders and fast scrolling better, which is every viewer's experience.
