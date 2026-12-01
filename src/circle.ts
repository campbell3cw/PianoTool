/** Point on the circle-of-fifths ring. Index 0 is straight up. */
export function circlePoint(index: number, count: number, radius: number): { x: number; y: number } {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  const round = (value: number) => Math.round(value * 100) / 100;
  return {
    x: round(150 + radius * Math.cos(angle)),
    y: round(150 + radius * Math.sin(angle)),
  };
}
