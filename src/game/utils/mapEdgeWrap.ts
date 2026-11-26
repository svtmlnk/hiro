import { GameObjects, Math as PhaserMath, Physics, Scene } from "phaser";
import { Hiro } from "../entities/hiro";

type Edge = "left" | "right" | "up" | "down";

interface EdgeDefinition {
  edge: Edge;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Teleports Hiro to the opposite edge when he overlaps an edge zone. */
export class MapEdgeWrap {
  private readonly zones: GameObjects.Zone[] = [];
  private isTeleporting = false;

  constructor(
    private readonly scene: Scene,
    private readonly hiro: Hiro,
    private readonly mapWidth: number,
    private readonly mapHeight: number,
    private readonly padding = 40,
    zoneThickness = 16,
  ) {
    const definitions: EdgeDefinition[] = [
      {
        edge: "left",
        x: zoneThickness / 2,
        y: mapHeight / 2,
        width: zoneThickness,
        height: mapHeight,
      },
      {
        edge: "right",
        x: mapWidth - zoneThickness / 2,
        y: mapHeight / 2,
        width: zoneThickness,
        height: mapHeight,
      },
      {
        edge: "up",
        x: mapWidth / 2,
        y: zoneThickness / 2,
        width: mapWidth,
        height: zoneThickness,
      },
      {
        edge: "down",
        x: mapWidth / 2,
        y: mapHeight - zoneThickness / 2,
        width: mapWidth,
        height: zoneThickness,
      },
    ];

    definitions.forEach(({ edge, x, y, width, height }) => {
      const zone = this.scene.add.zone(x, y, width, height);
      zone.setName(`map-wrap-${edge}`);
      this.scene.physics.add.existing(zone, true);
      this.scene.physics.add.overlap(this.hiro, zone, () => this.wrap(edge));
      this.zones.push(zone);
    });
  }

  private wrap(edge: Edge) {
    if (this.isTeleporting) return;

    this.isTeleporting = true;

    const x = PhaserMath.Clamp(
      this.hiro.x,
      this.padding,
      this.mapWidth - this.padding,
    );
    const y = PhaserMath.Clamp(
      this.hiro.y,
      this.padding,
      this.mapHeight - this.padding,
    );

    let targetX = x;
    let targetY = y;

    switch (edge) {
      case "left":
        targetX = this.mapWidth - this.padding;
        break;
      case "right":
        targetX = this.padding;
        break;
      case "up":
        targetY = this.mapHeight - this.padding;
        break;
      case "down":
        targetY = this.padding;
        break;
    }

    const body = this.hiro.body as Physics.Arcade.Body;
    body.reset(targetX, targetY);
    this.hiro.setVelocity(0);

    // The destination is outside its edge zone. This guard also prevents
    // simultaneous overlaps in corners from causing a second teleport.
    this.scene.time.delayedCall(150, () => {
      this.isTeleporting = false;
    });
  }
}
