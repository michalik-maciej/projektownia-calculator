import { Ref } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { useQuery } from "@tanstack/react-query"

import { OfferInput, OfferOutput } from "@/schemas/Offer.schema"

import { LayoutPlanHeader } from "./LayoutPlanHeader"
import { inventoryQueries } from "../../../inventory/inventory.api"
import { formatLayoutCode } from "../../helpers/formatLayoutCode"
import { getLayoutName } from "../../helpers/getLayoutName"
import { isItemSetLayout } from "../../helpers/isItemSetLayout"
import { BreakdownList } from "../BreakdownList"
import { ComponentQuantityFields } from "../editor/ComponentQuantityFields"
import { EditorPanel, PanelTab } from "../editor/EditorPanel"
import { LayoutActions } from "../editor/LayoutActions"

export function ItemSetPlan({
  dragHandleRef,
  isSelected,
  layoutIndex,
  onDuplicate,
  onRemove,
  onSelect,
  onSelectTab,
  panelTab,
  preview,
}: {
  dragHandleRef: Ref<HTMLDivElement>
  isSelected: boolean
  layoutIndex: number
  onDuplicate: () => void
  onRemove: () => void
  onSelect: () => void
  onSelectTab: (tab: PanelTab) => void
  panelTab: PanelTab
  preview: OfferOutput["layouts"][number] | undefined
}) {
  const { control } = useFormContext<OfferInput>()
  const layout = useWatch({ control, name: `layouts.${layoutIndex}` })
  const { data: inventoryItems = [] } = useQuery(inventoryQueries.list())

  if (!layout || !isItemSetLayout(layout)) return null

  return (
    <article className="flex flex-col gap-3">
      <LayoutPlanHeader
        dragHandleRef={dragHandleRef}
        isSelected={isSelected}
        layoutIndex={layoutIndex}
        preview={preview}
      />

      <button
        className={`flex w-full max-w-md flex-col gap-1 border p-3 text-left text-sm transition-colors hover:bg-highlight-soft/50 ${
          isSelected
            ? "border-2 border-foreground bg-highlight-soft"
            : "border-foreground bg-card/90"
        }`}
        onClick={onSelect}
        type="button"
      >
        {layout.items.length === 0 ? (
          <span className="text-muted-foreground">
            Zestaw jest pusty. Kliknij, żeby dodać elementy.
          </span>
        ) : (
          layout.items.map(({ id, quantity }) => (
            <span className="flex justify-between gap-4" key={id}>
              <span>
                {inventoryItems.find((item) => item.id === id)?.label ?? id}
              </span>
              <span className="tabular-nums">{quantity} szt.</span>
            </span>
          ))
        )}
      </button>

      {isSelected && (
        <EditorPanel
          onSelectTab={onSelectTab}
          eyebrow={formatLayoutCode(layoutIndex, layout)}
          tab={panelTab}
          title={getLayoutName(layout)}
        >
          {panelTab === "edit" && (
            <div className="flex flex-col gap-4">
              <ComponentQuantityFields
                label="Elementy"
                name={`layouts.${layoutIndex}.items`}
              />
              <LayoutActions onDuplicate={onDuplicate} onRemove={onRemove} />
            </div>
          )}
          {panelTab === "breakdown" && (
            <BreakdownList breakdown={preview?.breakdown} />
          )}
        </EditorPanel>
      )}
    </article>
  )
}
