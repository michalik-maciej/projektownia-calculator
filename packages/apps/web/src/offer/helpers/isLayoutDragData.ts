export const LAYOUT_DRAG_TYPE = "layout"

export type LayoutDragData = {
  height: number
  index: number
  type: typeof LAYOUT_DRAG_TYPE
}

export function isLayoutDragData(
  data: Record<string | symbol, unknown>,
): data is LayoutDragData {
  return data.type === LAYOUT_DRAG_TYPE && typeof data.index === "number"
}
