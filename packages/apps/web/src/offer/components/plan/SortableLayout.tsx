import {
  CSSProperties,
  ReactNode,
  RefObject,
  useEffect,
  useRef,
  useState,
} from "react"
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine"
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter"
import { attachClosestEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge"

import {
  LAYOUT_GAP_PX,
  LayoutDragLayout,
} from "../../helpers/getLayoutDragLayout"
import {
  isLayoutDragData,
  LAYOUT_DRAG_TYPE,
} from "../../helpers/isLayoutDragData"

const DROP_ZONE_INSET_PX = 12
const DROP_ZONE_FRAME = "rounded-lg border-2 border-dashed border-input"

type DragState = "dragging" | "idle" | "preview"

const DRAG_STATE_CLASSNAMES: Record<DragState, string> = {
  dragging: "opacity-40",
  idle: "",
  preview: "-m-3 rounded-lg border border-foreground/15 bg-card/80 p-3",
}

export function SortableLayout({
  children,
  dragLayout,
  index,
  isSaving,
}: {
  children: (dragHandleRef: RefObject<HTMLDivElement | null>) => ReactNode
  dragLayout: LayoutDragLayout | null
  index: number
  isSaving: boolean
}) {
  const elementRef = useRef<HTMLDivElement>(null)
  const dragHandleRef = useRef<HTMLDivElement>(null)
  const [dragState, setDragState] = useState<DragState>("idle")

  useEffect(() => {
    const element = elementRef.current
    const dragHandle = dragHandleRef.current

    if (!element || !dragHandle) return

    return combine(
      draggable({
        dragHandle,
        element,
        getInitialData: () => ({
          height: element.offsetHeight,
          index,
          type: LAYOUT_DRAG_TYPE,
        }),
        onDragStart: () => setDragState("dragging"),
        onDrop: () => setDragState("idle"),
        onGenerateDragPreview: () => setDragState("preview"),
      }),
      dropTargetForElements({
        canDrop: ({ source }) =>
          isLayoutDragData(source.data) && source.element !== element,
        element,
        getData: ({ input }) =>
          attachClosestEdge(
            { index, type: LAYOUT_DRAG_TYPE },
            {
              allowedEdges: ["top", "bottom"],
              element,
              input,
            },
          ),
      }),
    )
  }, [index])

  return (
    <div
      className={`group/layout relative ${DRAG_STATE_CLASSNAMES[dragState]}`}
      data-dragging={dragState === "dragging" || undefined}
      data-saving={isSaving || undefined}
      ref={elementRef}
      style={dragLayout?.style}
    >
      {children(dragHandleRef)}
      <div
        aria-hidden
        className={`pointer-events-none absolute -inset-3 opacity-0 transition-opacity duration-150 group-has-[[data-drag-handle]:hover]/layout:opacity-100 group-data-dragging/layout:hidden ${DROP_ZONE_FRAME}`}
      />
      {dragLayout && (
        <>
          <DropZone
            height={dragLayout.dropZoneBefore}
            style={{
              bottom: `calc(100% + ${LAYOUT_GAP_PX - DROP_ZONE_INSET_PX}px)`,
            }}
          />
          <DropZone
            height={dragLayout.dropZoneAfter}
            style={{
              top: `calc(100% + ${LAYOUT_GAP_PX - DROP_ZONE_INSET_PX}px)`,
            }}
          />
        </>
      )}
    </div>
  )
}

function DropZone({ height, style }: { height: number; style: CSSProperties }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute -inset-x-3 transition-[height,opacity] duration-200 ${DROP_ZONE_FRAME}`}
      style={{
        ...style,
        height: height && height + 2 * DROP_ZONE_INSET_PX,
        opacity: height ? 1 : 0,
      }}
    />
  )
}
