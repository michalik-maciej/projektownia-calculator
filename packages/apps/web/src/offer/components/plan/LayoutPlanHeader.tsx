import { Copy, Loader2, Trash2 } from "lucide-react"
import { Ref, useId } from "react"
import { Controller, useFormContext, useWatch } from "react-hook-form"

import { OfferInput, OfferOutput } from "@/schemas/Offer.schema"

import { Badge } from "../../../core/ui/badge"
import { Button } from "../../../core/ui/button"
import { Label } from "../../../core/ui/label"
import { Switch } from "../../../core/ui/switch"
import { textName } from "../../../core/ui/typography"
import { formatLayoutCode } from "../../helpers/formatLayoutCode"
import { getLayoutName } from "../../helpers/getLayoutName"
import { LayoutCode } from "../LayoutCode"

export function LayoutPlanHeader({
  dragHandleRef,
  isSelected,
  layoutIndex,
  onDuplicate,
  onRemove,
  preview,
}: {
  dragHandleRef: Ref<HTMLDivElement>
  isSelected: boolean
  layoutIndex: number
  onDuplicate: () => void
  onRemove: () => void
  preview: OfferOutput["layouts"][number] | undefined
}) {
  const { control } = useFormContext<OfferInput>()
  const inOfferId = useId()
  const layout = useWatch({ control, name: `layouts.${layoutIndex}` })

  if (!layout) return null

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="relative flex items-center">
        <Loader2
          aria-label="Zapisywanie kolejności"
          className="absolute top-1/2 right-full mr-3 hidden h-5 w-5 -translate-y-1/2 animate-spin text-muted-foreground group-data-saving/layout:block"
        />
        <div
          aria-label="Przeciągnij, żeby zmienić kolejność ciągu"
          data-drag-handle
          className="flex cursor-grab items-center gap-3 transition-opacity duration-150 hover:opacity-60 active:cursor-grabbing group-data-dragging/layout:opacity-60 group-data-saving/layout:opacity-60"
          ref={dragHandleRef}
        >
          <LayoutCode
            code={formatLayoutCode(layoutIndex, layout)}
            isHighlighted={isSelected}
          />
          <span className={textName}>{getLayoutName(layout)}</span>
          <p className="font-mono text-xs text-muted-foreground">
            {preview?.description ?? "liczenie…"}
          </p>
          {layout.drawingRunNumber !== undefined && (
            <Badge variant="outline">PDF ({layout.drawingRunNumber})</Badge>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Label
          className="cursor-pointer text-sm text-muted-foreground"
          htmlFor={inOfferId}
        >
          Wliczaj do oferty
        </Label>
        <Controller
          control={control}
          name={`layouts.${layoutIndex}.isExcludedFromOffer`}
          render={({ field }) => (
            <Switch
              checked={!field.value}
              id={inOfferId}
              onBlur={field.onBlur}
              onCheckedChange={(isInOffer) => field.onChange(!isInOffer)}
            />
          )}
        />
        <ActionDivider />
        <Button
          aria-label="Powiel ciąg"
          onClick={onDuplicate}
          size="icon"
          type="button"
          variant="outline"
        >
          <Copy className="h-4 w-4" />
        </Button>
        <ActionDivider />
        <Button
          aria-label="Usuń ciąg"
          className="text-destructive hover:text-destructive"
          onClick={onRemove}
          size="icon"
          type="button"
          variant="outline"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}

function ActionDivider() {
  return <div aria-hidden className="h-1 w-1 mx-1 bg-foreground/80" />
}
