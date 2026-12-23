/** Every kind of page opens on its own scene (art/places.mjs). */
export type Place = "sea" | "sky" | "gate" | "desk" | "highway" | "drive" | "depot" | "kiosk" | "crew";

const PLACES: Array<[RegExp, Place]> = [
  [/jebel-ali/, "sea"],
  [/air-|jkia/, "sky"],
  [/warehous|special-economic/, "depot"],
  [/vehicle|import-car/, "drive"],
  [/clearing-forwarding|mombasa-c|nairobi-icd|how-to-clear/, "gate"],
  [/^\/(customs|kra|import-duty|downloads|newsletter)|\/blog\/kenya-import/, "desk"],
  [/overland|transit|cross-border|project/, "highway"],
  [/^\/about/, "crew"],
  [/^\/blog\.html/, "kiosk"],
];

export const placeOf = (path: string): Place => PLACES.find(([pattern]) => pattern.test(path))?.[1] || "sea";
