import { useCallback, useMemo, useRef, useEffect } from "react";
import {
  assignVariant,
  trackEvent,
  type Experiment,
} from "@/lib/experiments";

export interface UseExperimentResult<V extends string> {
  /** The variant assigned to the current visitor. */
  variant: V;
  /** True while the visitor is on the first (control) variant. */
  isControl: boolean;
  /**
   * Record a conversion (or any custom) event, automatically tagged with this
   * experiment's id and the visitor's variant.
   */
  track: (name: string, props?: Record<string, unknown>) => void;
}

/**
 * React binding for the A/B harness. Resolves a sticky variant for the given
 * experiment and fires a one-time "exposure" event when the component mounts.
 *
 * @example
 * const { variant, track } = useExperiment({
 *   id: "cta_copy",
 *   variants: ["control", "action"] as const,
 * });
 */
export function useExperiment<V extends string>(
  experiment: Experiment<V>,
): UseExperimentResult<V> {
  // Resolve once per mount — assignment is deterministic and sticky anyway.
  const variant = useMemo(() => assignVariant(experiment), [experiment.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const exposed = useRef(false);
  useEffect(() => {
    if (exposed.current) return;
    exposed.current = true;
    trackEvent("exposure", { experimentId: experiment.id, variant });
  }, [experiment.id, variant]);

  const track = useCallback(
    (name: string, props?: Record<string, unknown>) => {
      trackEvent(name, { experimentId: experiment.id, variant, props });
    },
    [experiment.id, variant],
  );

  return {
    variant,
    isControl: variant === experiment.variants[0],
    track,
  };
}
