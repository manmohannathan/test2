// App-level stabilisation for this bundled MindAR version.
// Units for translation thresholds are marker widths, not metres or centimetres.
export const TRACKING = {
  acquireMs: 80,
  acquireSamples: 2,
  acquireWidths: .3,
  acquireRadians: .35,
  staleMs: 400,
  baseResponse: 12,
  motionResponse: 32,
  jumpWidths: .65,
  jumpRadians: .65,
  confirmWidths: .3,
  confirmRadians: .3,
  arPixelRatio: 1.5
};
