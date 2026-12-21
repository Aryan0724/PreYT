/**
 * Pixel measurements produced by the browser from the uploaded thumbnail.
 * Shared by the client extractor, the analysis route and the scoring engine.
 */
export interface ImageMetrics {
  width: number
  height: number
  aspect_ratio: number
  /** Mean sRGB luma, 0-100. */
  brightness: number
  /** Normalised luma standard deviation, 0-100. */
  contrast: number
  /** WCAG contrast ratio between the 10th and 90th luminance percentiles. */
  contrast_ratio: number
  /** Mean HSL saturation, 0-100. */
  saturation: number
  /** Hasler-Süsstrunk colourfulness, normalised to 0-100. */
  colorfulness: number
  /** Share of pixels with a strong Sobel gradient, 0-100. */
  edge_density: number
  /** Mean luma of the central 50% crop, 0-100. */
  center_luma: number
  /** Mean luma outside the central 50% crop, 0-100. */
  border_luma: number
  /** Absolute centre-to-border luminance separation, 0-100. */
  subject_contrast: number
  /** Share of pixels below 20% luma, 0-100. */
  dark_ratio: number
  /** Share of pixels above 80% luma, 0-100. */
  light_ratio: number
  /** Strong-gradient share inside the bottom-right duration badge area. */
  bottom_right_edge_density: number
  /** Mean luma inside the bottom-right duration badge area. */
  bottom_right_luma: number
  /** Gradient-weighted focal point, 0-100. */
  focal_x_pct: number
  focal_y_pct: number
  dominant_colors: string[]
  sample_width: number
  sample_height: number
}
