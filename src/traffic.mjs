// A preview needs the offered load and headroom without the provider registry.
export function demand({attempts, seconds, utilization}) {
  const slotSeconds = attempts * seconds;
  return {
    offeredLoad: slotSeconds / 3600,
    needed: Math.ceil(slotSeconds * 100 / (3600 * utilization))
  };
}
