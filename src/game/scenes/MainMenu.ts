import { Scene, GameObjects } from "phaser";

export class MainMenu extends Scene {
  title: GameObjects.Text;
  info: GameObjects.Text;
  text: GameObjects.Text;

  constructor() {
    super("MainMenu");
  }

  create() {
    this.title = this.add
      .text(320, 50, "---Instruction---", {
        fontFamily: "PIXY",
        fontSize: 23,
        color: "#bfbfbf",
        stroke: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    this.info = this.add
      .text(320, 230, "[⬆] [⬇] [⬅] [➡] - move / choose\n\n[E] - interact / skip dialogues", {
        fontFamily: "PIXY",
        fontSize: 23,
        color: "#bfbfbf",
        stroke: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    this.text = this.add
      .text(320, 430, "[ Press ENTER to run program ]", {
        fontFamily: "PIXY",
        fontSize: 16,
        color: "#bfbfbfb9",
        stroke: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    this.input.keyboard.on("keydown-ENTER", () => {
      this.scene.stop();
      setTimeout(() => {
        this.scene.start("World", { x: 490, y: 480 });
      }, 1000);
    });
  }
}
