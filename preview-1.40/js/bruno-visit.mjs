// Pose weights run from zero to one. The experience level is fixed when a visit starts.
export function quietVisitPose(seconds, experienced) {
  const ramp = (start, end) => {
    const t = Math.max(0, Math.min(1, (seconds - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  const watch = ramp(.25, 1.4);
  const relax = ramp(1.4, 2.7);
  const approach = experienced ? ramp(2.8, 4.3) : 0;
  return {watch, relax, approach, rest: .94 - .17 * watch - .77 * approach};
}
