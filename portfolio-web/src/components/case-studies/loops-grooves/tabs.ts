/** The tab a key leads to, wrapping around; undefined for any other key. */
export function nextTab(key: string, index: number, count: number) {
  return {
    ArrowRight: (index + 1) % count,
    ArrowDown: (index + 1) % count,
    ArrowLeft: (index - 1 + count) % count,
    ArrowUp: (index - 1 + count) % count,
    Home: 0,
    End: count - 1,
  }[key];
}
