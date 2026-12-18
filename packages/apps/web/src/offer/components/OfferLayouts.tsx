import { RefObject, useEffect, useRef, useState } from "react"
import { useFieldArray, useFormContext, useFormState } from "react-hook-form"
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine"
import {
  dropTargetForElements,
  monitorForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter"
import { reorder } from "@atlaskit/pragmatic-drag-and-drop/reorder"
import { autoScrollWindowForElements } from "@atlaskit/pragmatic-drag-and-drop-auto-scroll/element"
import { extractClosestEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge"
import { getReorderDestinationIndex } from "@atlaskit/pragmatic-drag-and-drop-hitbox/util/get-reorder-destination-index"
import { useQueryClient } from "@tanstack/react-query"

import { OfferInput, OfferOutput, SavedOffer } from "@/schemas/Offer.schema"

import { EditorPanel, PanelTab } from "./editor/EditorPanel"
import { OfferSettings } from "./OfferSettings"
import { AddLayoutSlot } from "./plan/AddLayoutSlot"
import { GondolaLayoutPlan } from "./plan/GondolaLayoutPlan"
import { ImpulseLayoutPlan } from "./plan/ImpulseLayoutPlan"
import { ItemSetPlan } from "./plan/ItemSetPlan"
import { SortableLayout } from "./plan/SortableLayout"
import { WallLayoutPlan } from "./plan/WallLayoutPlan"
import { useIsDemo } from "../../user/hooks/useIsDemo"
import { createDefaultGondolaLayout } from "../helpers/createDefaultGondolaLayout"
import { createDefaultImpulseLayout } from "../helpers/createDefaultImpulseLayout"
import { createDefaultWallLayout } from "../helpers/createDefaultWallLayout"
import {
  getLayoutDragLayout,
  LAYOUT_GAP_PX,
  LayoutDrag,
} from "../helpers/getLayoutDragLayout"
import { isGondolaLayout } from "../helpers/isGondolaLayout"
import { isImpulseLayout } from "../helpers/isImpulseLayout"
import { isItemSetLayout } from "../helpers/isItemSetLayout"
import { isLayoutDragData } from "../helpers/isLayoutDragData"
import { useImportPdf } from "../hooks/useImportPdf"
import { useInventoryDimensions } from "../hooks/useInventoryDimensions"
import { useOffer } from "../hooks/useOffer"
import { offerQueries } from "../offer.api"
import { LayoutPart } from "../offer.types"

type SelectedUnit = {
  layoutIndex: number
  part: LayoutPart
  unitIndex: number
}

export function OfferLayouts({ output }: { output: OfferOutput | undefined }) {
  const { control, getValues } = useFormContext<OfferInput>()
  const { append, fields, insert, move, remove } = useFieldArray({
    control,
    name: "layouts",
  })
  const [selectedUnit, setSelectedUnit] = useState<SelectedUnit | null>(null)
  const [selectedShelfIndex, setSelectedShelfIndex] = useState(0)
  const [panelTab, setPanelTab] = useState<PanelTab>("edit")
  const [drag, setDrag] = useState<LayoutDrag | null>(null)
  const dragRef = useRef<LayoutDrag | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const [movedIndex, setMovedIndex] = useState<number | null>(null)
  const { isDirty } = useFormState({ control })
  const { offerId } = useOffer()
  const queryClient = useQueryClient()

  if (movedIndex !== null && !isDirty) setMovedIndex(null)

  const dimensions = useInventoryDimensions()
  const defaultWallLayout = createDefaultWallLayout(dimensions)
  const defaultGondolaLayout = createDefaultGondolaLayout(dimensions)
  const defaultImpulseLayout = createDefaultImpulseLayout(dimensions)
  const isDemo = useIsDemo()
  const importPdf = useImportPdf(append)

  useEffect(() => {
    const updateDrag = (next: LayoutDrag | null) => {
      dragRef.current = next
      setDrag(next)
    }

    const section = sectionRef.current

    if (!section) return

    return combine(
      autoScrollWindowForElements({
        canScroll: ({ source }) => isLayoutDragData(source.data),
      }),
      dropTargetForElements({
        canDrop: ({ source }) => isLayoutDragData(source.data),
        element: section,
      }),
      monitorForElements({
        canMonitor: ({ source }) => isLayoutDragData(source.data),
        onDragStart: ({ source }) => {
          if (!isLayoutDragData(source.data)) return

          const { height, index } = source.data

          updateDrag({ from: index, height, to: index })
        },
        onDrag: ({ location }) => {
          const current = dragRef.current
          const target = location.current.dropTargets[0]

          if (!current || !target || !isLayoutDragData(target.data)) return

          const to = getReorderDestinationIndex({
            axis: "vertical",
            closestEdgeOfTarget: extractClosestEdge(target.data),
            indexOfTarget: target.data.index,
            startIndex: current.from,
          })

          if (to !== current.to) updateDrag({ ...current, to })
        },
        onDrop: () => {
          const current = dragRef.current

          if (current && current.to !== current.from) {
            const { from, to } = current

            move(from, to)
            queryClient.setQueryData<SavedOffer>(
              offerQueries.details(offerId ?? "").queryKey,
              (offer) =>
                offer?.output
                  ? {
                      ...offer,
                      output: {
                        ...offer.output,
                        layouts: reorder({
                          finishIndex: to,
                          list: offer.output.layouts,
                          startIndex: from,
                        }),
                      },
                    }
                  : offer,
            )
            setMovedIndex(to)
            setSelectedUnit(null)
          }

          updateDrag(null)
        },
      }),
    )
  }, [move, offerId, queryClient])

  const selectUnit = (
    layoutIndex: number,
    unitIndex: number | null,
    part: LayoutPart = "middle",
  ) => {
    setSelectedUnit(
      unitIndex === null ? null : { layoutIndex, part, unitIndex },
    )
    setSelectedShelfIndex(0)
  }

  return (
    <section
      ref={sectionRef}
      className="mr-96 flex flex-col bg-plan-grid pt-6 pr-8 pb-16 pl-12"
      style={{ rowGap: LAYOUT_GAP_PX }}
    >
      {fields.map((field, index) => {
        const layout = getValues(`layouts.${index}`)
        const isSelectedLayout = selectedUnit?.layoutIndex === index
        const renderPlan = (
          dragHandleRef: RefObject<HTMLDivElement | null>,
        ) => {
          const planProps = {
            dragHandleRef,
            layoutIndex: index,
            onDuplicate: () => {
              insert(index + 1, structuredClone(getValues(`layouts.${index}`)))
              setSelectedUnit(null)
            },
            onRemove: () => {
              remove(index)
              setSelectedUnit(null)
            },
            onSelectShelf: setSelectedShelfIndex,
            onSelectTab: setPanelTab,
            panelTab,
            preview: output?.layouts[index],
            selectedShelfIndex,
            selectedUnitIndex: isSelectedLayout ? selectedUnit.unitIndex : null,
          }

          if (layout && isItemSetLayout(layout)) {
            return (
              <ItemSetPlan
                dragHandleRef={dragHandleRef}
                isSelected={isSelectedLayout}
                layoutIndex={index}
                onDuplicate={planProps.onDuplicate}
                onRemove={planProps.onRemove}
                onSelect={() => selectUnit(index, 0)}
                onSelectTab={setPanelTab}
                panelTab={panelTab}
                preview={planProps.preview}
              />
            )
          }

          if (layout && isImpulseLayout(layout)) {
            return (
              <ImpulseLayoutPlan
                {...planProps}
                onSelectUnit={(unitIndex) => selectUnit(index, unitIndex)}
              />
            )
          }

          return layout && isGondolaLayout(layout) ? (
            <GondolaLayoutPlan
              {...planProps}
              onSelectUnit={(unitIndex, part) =>
                selectUnit(index, unitIndex, part)
              }
              selectedPart={isSelectedLayout ? selectedUnit.part : "middle"}
            />
          ) : (
            <WallLayoutPlan
              {...planProps}
              onSelectUnit={(unitIndex) => selectUnit(index, unitIndex)}
            />
          )
        }

        return (
          <SortableLayout
            index={index}
            isSaving={index === movedIndex}
            key={field.id}
            dragLayout={getLayoutDragLayout(index, fields.length, drag)}
          >
            {renderPlan}
          </SortableLayout>
        )
      })}

      <div className="flex flex-col gap-3">
        <AddLayoutSlot
          isImportingPdf={importPdf.isPending}
          onAddGondola={
            defaultGondolaLayout && (() => append(defaultGondolaLayout))
          }
          onAddImpulse={
            defaultImpulseLayout && (() => append(defaultImpulseLayout))
          }
          onAddItemSet={() => append({ items: [] })}
          onAddWall={defaultWallLayout && (() => append(defaultWallLayout))}
          onImportPdf={isDemo ? null : importPdf.mutate}
        />
        <OfferSettings />
      </div>

      {!selectedUnit && (
        <EditorPanel title="Edycja">
          <p className="text-sm text-muted-foreground">
            Kliknij regał na planie, żeby edytować jego wymiary i półki.
          </p>
        </EditorPanel>
      )}
    </section>
  )
}
