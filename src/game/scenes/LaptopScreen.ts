import { Scene, GameObjects } from "phaser";
import {
  LOCATION_SPAWNS,
  type LaptopScreenData,
  type LocationName,
  type SceneSpawnData,
} from "../utils/travel";

const LOCATIONS: LocationName[] = ["World", "Park"];

export class LaptopScreen extends Scene {
  private title: GameObjects.Text;
  private options: GameObjects.Text[] = [];
  private selectedIndex = 0;
  private returnScene: LocationName = "World";
  private returnData: SceneSpawnData = {};

  constructor() {
    super("LaptopScreen");
  }

  init(data: LaptopScreenData = {}) {
    this.returnScene = data.from ?? "World";
    this.returnData = {
      x: data.x,
      y: data.y,
      side: data.side,
    };
    this.selectedIndex = this.returnScene === "Park" ? 1 : 0;
  }

  create() {
    this.title = this.add
      .text(150, 40, "Choose location", {
        fontFamily: "PIXY",
        fontSize: 23,
        color: "#bfbfbf",
        stroke: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    this.options = LOCATIONS.map((location, index) =>
      this.add
        .text(115, 100 + index * 56, location, {
          fontFamily: "PIXY",
          fontSize: 25,
          color: "#74858a",
          stroke: "#000000",
          align: "center",
        })
        .setOrigin(0.5),
    );

    this.updateOptions();

    this.input.keyboard.addCapture([
      "UP",
      "DOWN",
      "LEFT",
      "RIGHT",
      "E",
      "ESC",
    ]);
    this.input.keyboard.on("keydown-UP", this.selectPrevious, this);
    this.input.keyboard.on("keydown-LEFT", this.selectPrevious, this);
    this.input.keyboard.on("keydown-DOWN", this.selectNext, this);
    this.input.keyboard.on("keydown-RIGHT", this.selectNext, this);
    this.input.keyboard.on("keydown-E", this.travel, this);
    this.input.keyboard.on("keydown-ESC", this.goBack, this);
  }

  private selectPrevious() {
    this.selectedIndex =
      (this.selectedIndex - 1 + LOCATIONS.length) % LOCATIONS.length;
    this.updateOptions();
  }

  private selectNext() {
    this.selectedIndex = (this.selectedIndex + 1) % LOCATIONS.length;
    this.updateOptions();
  }

  private updateOptions() {
    this.options.forEach((option, index) => {
      const selected = index === this.selectedIndex;
      option.setText(`${selected ? ">" : " "} ${LOCATIONS[index]}`);
      option.setColor(selected ? "#f0f5f5" : "#74858a");
      option.setScale(selected ? 1.08 : 1);
    });
  }

  private travel() {
    const destination = LOCATIONS[this.selectedIndex];
    this.scene.start(destination, { ...LOCATION_SPAWNS[destination] });
  }

  private goBack() {
    this.scene.start(this.returnScene, this.returnData);
  }
}
