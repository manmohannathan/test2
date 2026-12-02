// App-level stabilisation for this bundled MindAR version.
// Units for translation thresholds are marker widths, not metres or centimetres.
export const TRACKING = {
  acquireMs: 200,
  acquireSamples: 4,
  acquireWidths: .12,
  acquireRadians: .12,
  staleMs: 300,
  baseResponse: 12,
  motionResponse: 32,
  jumpWidths: .3,
  jumpRadians: .25,
  confirmWidths: .16,
  confirmRadians: .16,
  arPixelRatio: 1.5
};
