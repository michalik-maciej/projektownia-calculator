import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { afterEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"

import { OfferInput } from "@/schemas/Offer.schema"

import { useOfferUndo } from "./useOfferUndo"

function Harness() {
  const form = useForm<OfferInput>({
    defaultValues: {
      discountPercentage: 0,
      layouts: [
        { depth: 37, height: 210, numberOfLayouts: 1, shelfUnits: [] },
        { depth: 47, height: 180, numberOfLayouts: 1, shelfUnits: [] },
      ],
      title: "Oferta",
    },
  })
  const { fields, move } = useFieldArray({
    control: form.control,
    name: "layouts",
  })
  const [title, layouts] = useWatch({
    control: form.control,
    name: ["title", "layouts"],
  })

  useOfferUndo({ form, isShortcutEnabled: true })

  return (
    <>
      <button
        onClick={() => form.setValue("title", "Sklep", { shouldDirty: true })}
        type="button"
      >
        Zmień tytuł
      </button>
      <button onClick={() => move(0, 1)} type="button">
        Przenieś
      </button>
      <ol>
        {fields.map((field, index) => (
          <li key={field.id}>
            {title}{" "}
            {layouts[index] && "height" in layouts[index]
              ? layouts[index].height
              : ""}
          </li>
        ))}
      </ol>
    </>
  )
}

const pressUndo = () => fireEvent.keyDown(window, { ctrlKey: true, key: "z" })
const listedRuns = () =>
  screen.getAllByRole("listitem").map((item) => item.textContent)

describe("useOfferUndo", () => {
  afterEach(cleanup)

  it("undoes the configurator's changes one at a time, latest first", () => {
    render(<Harness />)

    fireEvent.click(screen.getByRole("button", { name: "Zmień tytuł" }))
    fireEvent.click(screen.getByRole("button", { name: "Przenieś" }))
    expect(listedRuns()).toEqual(["Sklep 180", "Sklep 210"])

    pressUndo()
    expect(listedRuns()).toEqual(["Sklep 210", "Sklep 180"])

    pressUndo()
    expect(listedRuns()).toEqual(["Oferta 210", "Oferta 180"])
  })
})
