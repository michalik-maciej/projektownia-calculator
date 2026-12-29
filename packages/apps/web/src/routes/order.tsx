import { createFileRoute } from "@tanstack/react-router"

import { textName } from "../core/ui/typography"
import { BreakdownList } from "../offer/components/BreakdownList"
import { useOffer } from "../offer/hooks/useOffer"
import { useOfferColors } from "../offer/hooks/useOfferColors"

export const Route = createFileRoute("/order")({
  component: OrderPage,
})

function OrderPage() {
  const { offer } = useOffer({ keepFresh: true })
  const colors = useOfferColors()

  return (
    <section className="flex max-w-4xl flex-col gap-4 p-8">
      {offer?.output ? (
        <>
          <h1 className={textName}>Rozpiska {offer.output.title}</h1>
          <BreakdownList
            breakdown={offer.output.breakdown}
            colors={colors}
            pricing={offer.output.pricing}
          />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nie ma jeszcze czego rozpisać. Zbuduj ofertę w Konfiguratorze, a
          rozpiska pojawi się tutaj.
        </p>
      )}
    </section>
  )
}
