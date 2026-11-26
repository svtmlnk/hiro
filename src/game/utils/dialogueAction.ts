import { Scene, GameObjects, Sound, Time } from "phaser";
import dialogue from "./dialogue.json";
import { Hiro } from "../entities/hiro";

const TYPE_DELAY = 32;

export class DialogueAction {
  private readonly scene: Scene;
  private readonly hiro: Hiro;
  private readonly text: GameObjects.Text;
  private readonly box: GameObjects.Rectangle;
  private readonly sound: Sound.BaseSound;

  private currentDialogue: string[] = [];
  private currentIndex = 0;
  private isTalking = false;
  private typingTimer: Time.TimerEvent | null = null;

  constructor(scene: Scene, hiro: Hiro) {
    this.scene = scene;
    this.hiro = hiro;

    // scrollFactor(0) ignores camera movement, but Phaser still applies zoom.
    // Compensate it so the dialogue keeps its intended 640x480 layout.
    const zoom = scene.cameras.main.zoom;
    const centerX = scene.cameras.main.width / 2;
    const centerY = scene.cameras.main.height / 2;
    const uiX = (x: number) => centerX + (x - centerX) / zoom;
    const uiY = (y: number) => centerY + (y - centerY) / zoom;
    const uiScale = 1 / zoom;

    this.box = scene.add
      .rectangle(uiX(320), uiY(390), 560, 130, 0x151515, 1)
      .setStrokeStyle(2, 0xbfbfbf, 1)
      .setScale(uiScale)
      .setScrollFactor(0)
      .setDepth(1000)
      .setVisible(false);

    this.text = scene.add
      .text(uiX(54), uiY(340), "", {
        fontSize: 16,
        fontFamily: "PIXY",
        color: "#d4d4d4",
        align: "left",
        wordWrap: { width: 530, useAdvancedWrap: true },
      })
      .setScale(uiScale)
      .setScrollFactor(0)
      .setDepth(1001)
      .setVisible(false);

    this.sound = scene.sound.add("dialogue_sound", {
      loop: true,
      volume: 0.16,
    });

    scene.events.once("shutdown", () => {
      this.finishTyping();
      this.sound.destroy();
    });
  }

  get active() {
    return this.isTalking;
  }

  get typing() {
    return this.typingTimer !== null;
  }

  get lineIndex() {
    return this.currentIndex;
  }

  get renderedText() {
    return this.text.text;
  }

  talkFunc(elemName: string) {
    if (this.isTalking) {
      this.nextDialogue();
      return;
    }

    const elem = dialogue.find((item) => item.elem === elemName);
    if (!elem || elem.dialogues.length === 0) return;

    this.currentDialogue = [...elem.dialogues];
    this.currentIndex = 0;
    this.isTalking = true;

    this.hiro.setVelocity(0);
    this.hiro.stop();
    this.hiro.movePlayer = false;

    this.box.setVisible(true);
    this.text.setVisible(true);

    this.showCurrentDialogue();
  }

  private showCurrentDialogue() {
    const currentText = this.currentDialogue[this.currentIndex];
    let visibleCharacters = 0;

    this.finishTyping();
    this.text.setText("");
    this.sound.play();

    this.typingTimer = this.scene.time.addEvent({
      delay: TYPE_DELAY,
      repeat: Math.max(0, currentText.length - 1),
      callback: () => {
        visibleCharacters++;
        this.text.setText(currentText.slice(0, visibleCharacters));

        if (visibleCharacters >= currentText.length) {
          this.finishTyping();
        }
      },
    });
  }

  private finishTyping() {
    this.typingTimer?.remove(false);
    this.typingTimer = null;
    this.sound.stop();
  }

  private completeCurrentLine() {
    this.text.setText(this.currentDialogue[this.currentIndex]);
    this.finishTyping();
  }

  private nextDialogue() {
    // The first E reveals only the current line; it never skips the dialogue.
    if (this.typingTimer) {
      this.completeCurrentLine();
      return;
    }

    this.currentIndex++;

    if (this.currentIndex >= this.currentDialogue.length) {
      this.closeDialogue();
      return;
    }

    this.showCurrentDialogue();
  }

  private closeDialogue() {
    this.finishTyping();
    this.isTalking = false;
    this.currentDialogue = [];
    this.currentIndex = 0;

    this.box.setVisible(false);
    this.text.setVisible(false);

    this.hiro.setVelocity(0);
    this.hiro.movePlayer = true;
  }
}
