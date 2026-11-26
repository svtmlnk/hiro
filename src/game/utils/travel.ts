export type Side = "up" | "down" | "left" | "right";
export type LocationName = "World" | "Park";

export interface SceneSpawnData {
  x?: number;
  y?: number;
  side?: Side;
}

export interface LaptopScreenData extends SceneSpawnData {
  from?: LocationName;
}

export const LOCATION_SPAWNS: Record<LocationName, Required<SceneSpawnData>> = {
  World: { x: 490, y: 480, side: "down" },
  Park: { x: 400, y: 730, side: "right" },
};
