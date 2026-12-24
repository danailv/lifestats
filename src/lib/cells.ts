/** One path for a run of squares, so thousands of cells cost a single element. */
export function cellsPath(from: number, to: number, columns: number): string {
  let path = ""
  for (let i = from; i < to; i++) {
    path += `M${(i % columns) + 0.1} ${Math.floor(i / columns) + 0.1}h.8v.8h-.8z`
  }
  return path
}
