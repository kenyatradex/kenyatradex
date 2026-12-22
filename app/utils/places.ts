/**
 * Every page belongs somewhere on a shipment's way: at sea, in the air, at the customs desk, under the port crane, on the road
 * or in the warehouse. That decides its colour and the scene around its picture.
 */
export type Place = "sea" | "sky" | "customs" | "port" | "road" | "store";

const PLACES: Array<[RegExp, Place]> = [
  [/air-|jkia/, "sky"],
  [/warehous|special-economic/, "store"],
  [/clearing-forwarding|mombasa-customs|nairobi-icd|how-to-clear/, "port"],
  [/^\/(customs|kra|import-duty|downloads|newsletter)|\/blog\/kenya-import|^\/blog\.html/, "customs"],
  [/overland|transit|cross-border|project|about/, "road"],
];

export const placeOf = (path: string): Place =>
  /jebel-ali/.test(path) ? "sea" : PLACES.find(([pattern]) => pattern.test(path))?.[1] || "sea";
