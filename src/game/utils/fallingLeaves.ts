import { GameObjects, Math as PhaserMath, Scene } from "phaser";
import { SPRITES } from "./constants";

const LEAF_ANIMATION = "park_leaf_fall";
const LEAVES_COUNT = 32;
const SPAWN_INTERVAL = 120;
const FALL_ANGLE = PhaserMath.DegToRad(15);

export class FallingLeaves {
  private readonly scene: Scene;
  private readonly leaves: GameObjects.Sprite[] = [];
  private readonly centerX: number;
  private readonly centerY: number;
  private readonly zoom: number;

  constructor(scene: Scene) {
    this.scene = scene;

    const camera = scene.cameras.main;
    this.centerX = camera.width / 2;
    this.centerY = camera.height / 2;
    this.zoom = camera.zoom;

    if (!scene.anims.exists(LEAF_ANIMATION)) {
      scene.anims.create({
        key: LEAF_ANIMATION,
        frames: scene.anims.generateFrameNumbers(SPRITES.LEAF, {
          start: 0,
          end: 4,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }

    for (let index = 0; index < LEAVES_COUNT; index++) {
      const leaf = scene.add
        .sprite(0, 0, SPRITES.LEAF)
        .setScrollFactor(0)
        .setDepth(900)
        .setVisible(false);

      this.leaves.push(leaf);
      scene.time.delayedCall(index * SPAWN_INTERVAL, () =>
        this.launch(leaf, index / LEAVES_COUNT),
      );
    }
  }

  private screenX(x: number) {
    return this.centerX + (x - this.centerX) / this.zoom;
  }

  private screenY(y: number) {
    return this.centerY + (y - this.centerY) / this.zoom;
  }

  private launch(leaf: GameObjects.Sprite, progress = 0) {
    // Листья появляются по всей ширине верхней части экрана.
    const startX = PhaserMath.Between(-40, 700);
    const startY = PhaserMath.Between(-120, 0);

    // Все листья уходят в нижнюю часть экрана.
    const endY = PhaserMath.Between(520, 620);

    // 15° влево от вертикали.
    const fallDistance = (endY - startY) / Math.cos(FALL_ANGLE);
    const endX = startX - fallDistance * Math.sin(FALL_ANGLE);

    // Увеличенный размер листьев.
    const scale = PhaserMath.FloatBetween(1.5, 2.2);
    const safeProgress = PhaserMath.Clamp(progress, 0, 0.9);

    leaf
      .setPosition(
        this.screenX(startX + (endX - startX) * safeProgress),
        this.screenY(startY + (endY - startY) * safeProgress),
      )
      .setScale(scale / this.zoom)
      .setAlpha(PhaserMath.FloatBetween(0.65, 1))
      .setVisible(true);

    leaf.play(
      { key: LEAF_ANIMATION, startFrame: PhaserMath.Between(0, 4) },
      true,
    );

    this.scene.tweens.add({
      targets: leaf,
      x: this.screenX(endX),
      y: this.screenY(endY),
      duration: PhaserMath.Between(6500, 9500) * (1 - safeProgress),
      ease: "Linear",
      onComplete: () => {
        leaf.setVisible(false);
        leaf.anims.stop();

        this.scene.time.delayedCall(PhaserMath.Between(150, 900), () => {
          this.launch(leaf);
        });
      },
    });
  }
}
