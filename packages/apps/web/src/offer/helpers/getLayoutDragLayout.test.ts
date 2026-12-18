import { describe, expect, it } from "vitest"

import { getLayoutDragLayout, LAYOUT_GAP_PX } from "./getLayoutDragLayout"

describe("getLayoutDragLayout", () => {
  it("opens the dragged run's space where it will land and closes it where it was", () => {
    const drag = { from: 0, height: 300, to: 1 }

    expect(getLayoutDragLayout(0, 3, drag)?.style).toMatchObject({ height: 0 })
    expect(getLayoutDragLayout(1, 3, drag)).toMatchObject({
      dropZoneBefore: 0,
      style: { marginTop: 0 },
    })
    expect(getLayoutDragLayout(2, 3, drag)).toMatchObject({
      dropZoneBefore: 300,
      style: { marginTop: 300 + LAYOUT_GAP_PX },
    })
  })
})
