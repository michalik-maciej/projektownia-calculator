import { Copy, Trash2 } from "lucide-react"

import { Button } from "../../../core/ui/button"

export function LayoutActions({
  onDuplicate,
  onRemove,
}: {
  onDuplicate: () => void
  onRemove: () => void
}) {
  return (
    <div className="flex gap-1">
      <Button onClick={onDuplicate} size="sm" type="button" variant="ghost">
        <Copy className="h-3 w-3" />
        Powiel ciąg
      </Button>
      <Button
        className="text-destructive hover:text-destructive"
        onClick={onRemove}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Trash2 className="h-3 w-3" />
        Usuń ciąg
      </Button>
    </div>
  )
}
