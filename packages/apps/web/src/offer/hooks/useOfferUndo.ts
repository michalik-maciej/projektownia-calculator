import { useCallback, useEffect, useRef } from "react"
import { UseFormReturn } from "react-hook-form"

import { OfferInput } from "@/schemas/Offer.schema"

const TYPING_MERGE_MS = 1000

function isEditable(element: Element | null) {
  return (
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement ||
    (element instanceof HTMLInputElement &&
      !["button", "checkbox", "radio"].includes(element.type)) ||
    (element instanceof HTMLElement && element.isContentEditable)
  )
}

export function useOfferUndo({
  form,
  isShortcutEnabled,
}: {
  form: UseFormReturn<OfferInput>
  isShortcutEnabled: boolean
}) {
  const historyRef = useRef<string[]>([])
  const currentRef = useRef(JSON.stringify(form.getValues()))
  const lastTypingRef = useRef<{ at: number; name: string } | null>(null)

  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ name, values }) => {
          const serialized = JSON.stringify(values)

          if (serialized === currentRef.current) return

          const now = Date.now()
          const lastTyping = lastTypingRef.current
          const isTyping = !!name && isEditable(document.activeElement)
          const continuesTyping =
            isTyping &&
            lastTyping?.name === name &&
            now - lastTyping.at < TYPING_MERGE_MS

          if (!continuesTyping) historyRef.current.push(currentRef.current)

          currentRef.current = serialized
          lastTypingRef.current = isTyping && name ? { at: now, name } : null
        },
      }),
    [form],
  )

  const clearHistory = useCallback(() => {
    historyRef.current = []
    currentRef.current = JSON.stringify(form.getValues())
    lastTypingRef.current = null
  }, [form])

  useEffect(() => {
    if (!isShortcutEnabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const isUndo =
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        event.key.toLowerCase() === "z"

      if (!isUndo || isEditable(document.activeElement)) return

      const previous = historyRef.current.pop()

      if (!previous) return

      event.preventDefault()
      currentRef.current = previous
      lastTypingRef.current = null
      form.reset(JSON.parse(previous), { keepDefaultValues: true })
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [form, isShortcutEnabled])

  return { clearHistory }
}
