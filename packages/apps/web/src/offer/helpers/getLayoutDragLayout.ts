import { CSSProperties } from "react"

export const LAYOUT_GAP_PX = 40

export type LayoutDrag = { from: number; height: number; to: number }

export type LayoutDragLayout = {
  dropZoneAfter: number
  dropZoneBefore: number
  style: CSSProperties
}

const TRANSITION = "height 200ms ease, margin 200ms ease"

export function getLayoutDragLayout(
  index: number,
  count: number,
  drag: LayoutDrag | null,
): LayoutDragLayout | null {
  if (!drag) return null

  const hasMoved = drag.to !== drag.from

  if (index === drag.from) {
    return {
      dropZoneAfter: 0,
      dropZoneBefore: 0,
      style: {
        height: hasMoved ? 0 : drag.height,
        marginBottom: hasMoved ? -LAYOUT_GAP_PX : 0,
        overflow: "hidden",
        transition: TRANSITION,
      },
    }
  }

  const indexWithoutDragged = index < drag.from ? index : index - 1
  const isLandingAtEnd = drag.to === count - 1
  const isLandingBefore =
    hasMoved && !isLandingAtEnd && indexWithoutDragged === drag.to
  const isLandingAfter =
    hasMoved && isLandingAtEnd && indexWithoutDragged === count - 2
  const space = drag.height + LAYOUT_GAP_PX

  return {
    dropZoneAfter: isLandingAfter ? drag.height : 0,
    dropZoneBefore: isLandingBefore ? drag.height : 0,
    style: {
      marginBottom: isLandingAfter ? space : 0,
      marginTop: isLandingBefore ? space : 0,
      transition: TRANSITION,
    },
  }
}
