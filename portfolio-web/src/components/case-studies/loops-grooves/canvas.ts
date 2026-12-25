/** Keeps a canvas as sharp as the screen and repaints it at every new size. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  onSize: (width: number, height: number) => void,
) {
  const observer = new ResizeObserver(() => {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const { clientWidth: width, clientHeight: height } = canvas;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    onSize(width, height);
  });
  observer.observe(canvas);
  return () => observer.disconnect();
}

/** A bar with fully round ends, like the ones in the shop's logo. */
export function drawBar(
  context: CanvasRenderingContext2D,
  x: number,
  middle: number,
  width: number,
  height: number,
) {
  const size = Math.max(width, height);
  context.beginPath();
  context.roundRect(x - width / 2, middle - size / 2, width, size, width / 2);
  context.fill();
}

/** Ease with a slight overshoot, so bars settle like a level meter. */
export const overshoot = (value: number) => {
  const t = Math.min(1, Math.max(0, value)) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
};
