import { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, within } from "@testing-library/react"

import { formatPrice } from "../helpers/formatPrice"

vi.stubEnv("VITE_API_URL", "http://localhost:3000")

const { BreakdownList } = await import("./BreakdownList")

function renderAs(role: "ADMIN" | "USER", ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } },
  })
  queryClient.setQueryData(["auth", "user"], { user: { role } })

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe("BreakdownList", () => {
  afterEach(cleanup)

  it("lists groups as legs, feet, backs, shelves, supports, covers, top covers, other", () => {
    const item = (id: string) => [{ basePrice: 0, id, label: id, quantity: 1 }]

    const { container } = renderAs(
      "ADMIN",
      <BreakdownList
        breakdown={{
          back: item("back"),
          baseCover: item("baseCover"),
          topCover: item("topCover"),
          foot: item("foot"),
          leg: item("leg"),
          misc: item("misc"),
          shelf: item("shelf"),
          support: item("support"),
        }}
      />,
    )

    expect(
      [...container.querySelectorAll("tbody th")].map((th) => th.textContent),
    ).toEqual([
      "Nogi",
      "Stopy",
      "Plecy",
      "Półki",
      "Wsporniki",
      "Osłony dolne",
      "Maskownice",
      "Inne",
    ])
  })

  it("shows each line's discounted unit price and discounted value", () => {
    const { container } = renderAs(
      "ADMIN",
      <BreakdownList
        breakdown={{
          leg: [{ basePrice: 90, id: "leg", label: "Noga", quantity: 10 }],
        }}
        pricing={{ basePrice: 90, discountPercentage: 10, discountPrice: 81 }}
      />,
    )

    expect(
      within(container)
        .getAllByRole("cell")
        .slice(0, 4)
        .map((cell) => cell.textContent),
    ).toEqual(["Noga", "10", formatPrice(8.1), formatPrice(81)])
  })

  it("shows no unit price for a line whose quantity cancels out to zero", () => {
    const { container } = renderAs(
      "ADMIN",
      <BreakdownList
        breakdown={{
          leg: [{ basePrice: 0, id: "leg", label: "Noga", quantity: 0 }],
        }}
        pricing={{ basePrice: 0, discountPercentage: 10, discountPrice: 0 }}
      />,
    )

    expect(
      within(container)
        .getAllByRole("cell")
        .slice(0, 4)
        .map((cell) => cell.textContent),
    ).toEqual(["Noga", "0", "—", formatPrice(0)])
  })

  it("shows prices to an admin only", () => {
    renderAs(
      "USER",
      <BreakdownList
        breakdown={{
          leg: [{ basePrice: 90, id: "leg", label: "Noga", quantity: 10 }],
        }}
        pricing={{ basePrice: 90, discountPercentage: 10, discountPrice: 81 }}
      />,
    )

    expect(
      screen.getAllByRole("columnheader").map((th) => th.textContent),
    ).toEqual(["Element", "Ilość", "Nogi"])
  })

  it("shows price strips in the strip colour and every other part in the metal colour", () => {
    renderAs(
      "USER",
      <BreakdownList
        breakdown={{
          leg: [{ basePrice: 0, id: "leg", label: "Noga 180", quantity: 4 }],
          priceStrip: [
            { basePrice: 0, id: "strip", label: "Listwa 100", quantity: 2 },
          ],
        }}
        colors={{
          metal: { fill: "#3d4252", label: "grafitowy" },
          priceStrip: { fill: "#ff0000", label: "czerwony" },
        }}
      />,
    )

    const colourOf = (label: string) =>
      within(screen.getByText(label).closest("tr")!).getAllByRole("cell")[1]
        ?.textContent

    expect(colourOf("Noga 180")).toBe("grafitowy")
    expect(colourOf("Listwa 100")).toBe("czerwony")
  })
})
