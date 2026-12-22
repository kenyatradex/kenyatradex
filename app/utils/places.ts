/** Every page stands somewhere on the container's journey, and takes that place's colour. */
export type Place = "sea" | "customs" | "road" | "sky";

const PLACES: Array<[RegExp, Place]> = [
  [/air-|jkia/, "sky"],
  [/^\/(customs|clearing|kra|mombasa|nairobi|import-duty|downloads)|\/blog\/(kenya-import|how-to-clear)/, "customs"],
  [/overland|transit-cargo|cross-border|project|export|special-economic|about|warehousing|\/blog\/transit/, "road"],
];

export const placeOf = (path: string): Place => PLACES.find(([pattern]) => pattern.test(path))?.[1] || "sea";
