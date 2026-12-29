import { useFormContext, useWatch } from "react-hook-form"

import { OfferInput } from "@/schemas/Offer.schema"

import {
  ColorSwatch,
  DEFAULT_METAL_COLOR,
  DEFAULT_PRICE_STRIP_COLOR,
  METAL_COLOR_SWATCHES,
  PRICE_STRIP_COLOR_SWATCHES,
} from "../helpers/offerColors"

export type OfferColorSwatches = {
  metal: ColorSwatch
  priceStrip: ColorSwatch | null
}

export function useOfferColors(): OfferColorSwatches {
  const { control } = useFormContext<OfferInput>()
  const [
    hasPriceStrips,
    metalColor = DEFAULT_METAL_COLOR,
    priceStripColor = DEFAULT_PRICE_STRIP_COLOR,
  ] = useWatch({
    control,
    name: ["hasPriceStrips", "metalColor", "priceStripColor"],
  })

  return {
    metal: METAL_COLOR_SWATCHES[metalColor],
    priceStrip: hasPriceStrips
      ? PRICE_STRIP_COLOR_SWATCHES[priceStripColor]
      : null,
  }
}
