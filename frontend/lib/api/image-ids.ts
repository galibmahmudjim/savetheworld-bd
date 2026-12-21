/**
 * The catalog ids this app references, grouped by where they are used.
 *
 * Components import these symbols rather than writing id strings inline, so a
 * typo is a compile error instead of a 404 at render time, and renaming an
 * entry in the backend catalog is a one-line change here.
 *
 * `backend/src/modules/images/image.catalog.ts` is the full list;
 * `pnpm --dir backend verify:catalog` checks it against the files on disk.
 */
export const IMAGE = {
  logoWordmark: "logo-wordmark",
  logoFigureLarge: "logo-figure-large",
  partnerDuEwu: "partner-du-ewu",

  bottleOutline: "bottle-outline",

  slideClimateCollage: "slide-climate-collage",
  slideWaterwayPollution: "slide-waterway-pollution",
  slideShorelineDebris: "slide-shoreline-debris",
  slideLandWaste: "slide-land-waste",
  slidePersistentPlastics: "slide-persistent-plastics",
  slideCovidPpeWaste: "slide-covid-ppe-waste",
  slideRiverChoked: "slide-river-choked",
  slideRiverbankAccumulation: "slide-riverbank-accumulation",
  slideMicroplasticsMagnified: "slide-microplastics-magnified",
  slideMicroplasticsSample: "slide-microplastics-sample",
  slideBurningPlastic: "slide-burning-plastic",
  slideRecyclingRoutes: "slide-recycling-routes",

  kidsIntro: "kids-intro",
  kidsPanel1: "kids-panel-1",
  kidsPanel2: "kids-panel-2",
  kidsPanel3: "kids-panel-3",
  kidsPanel4: "kids-panel-4",
  kidsPanel5: "kids-panel-5",
  kidsPanel6: "kids-panel-6",
} as const;

export type ImageId = (typeof IMAGE)[keyof typeof IMAGE];
