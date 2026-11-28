import { Scene, Sound } from "phaser";
import worldJSON from "../assets/world.json";
import { LAYERS, SIZES, SPRITES, TILES } from "../utils/constants";
import { Hiro } from "../entities/hiro";
import { MapEdgeWrap } from "../utils/mapEdgeWrap";
import { DialogueAction } from "../utils/dialogueAction";
import {
  LOCATION_SPAWNS,
  type LocationName,
  type SceneSpawnData,
  type Side,
} from "../utils/travel";

export class World extends Scene {
  private hiro?: Hiro;
  private spawnX = 400;
  private spawnY = 250;
  private spawnSide: Side = "down";
  private laptopZone;
  private bedZone;
  private flowerZone;
  private lampZone;
  private music:
    | Sound.NoAudioSound
    | Sound.HTML5AudioSound
    | Sound.WebAudioSound;
  private edgeWrap?: MapEdgeWrap;
  private dialogueAction?: DialogueAction;

  constructor() {
    super("World");
  }

  preload() {
    this.load.tilemapTiledJSON("world_map", worldJSON);
  }

  init(data: SceneSpawnData = {}) {
    this.spawnX = data.x ?? 400;
    this.spawnY = data.y ?? 250;
    this.spawnSide = data.side ?? "down";
  }

  create() {
    const map = this.make.tilemap({ key: "world_map" });

    const tileset = map.addTilesetImage(
      worldJSON.tilesets[3].name,
      TILES.GROUND,
      SIZES.TILES,
      SIZES.TILES,
    );
    const tileItemset = map.addTilesetImage(
      worldJSON.tilesets[4].name,
      TILES.INTERIOR,
      SIZES.TILES,
      SIZES.TILES,
    );

    map.createLayer(LAYERS.GROUND, tileset, 0, 0);
    map.createLayer(LAYERS.ITEMS_DOWN, tileItemset, 0, 0);
    const itemsLayer = map.createLayer(LAYERS.ITEMS, [tileItemset], 0, 0);

    this.hiro = new Hiro(
      this,
      this.spawnX,
      this.spawnY,
      SPRITES.HIRO,
      this.spawnSide,
      (zoneName) => this.changeScene(zoneName),
      (zoneName) => this.interactWithObject(zoneName),
    );

    map.createLayer(LAYERS.ITEMS_UP, [tileItemset], 0, 0);

    this.cameras.main.startFollow(this.hiro);
    this.cameras.main.setZoom(2);
    this.cameras.main.setBackgroundColor("#d4d4d4");
    this.cameras.main.fadeIn(200, 0, 0, 0);

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.hiro.setCollideWorldBounds(true);
    this.physics.add.collider(this.hiro, itemsLayer);
    itemsLayer.setCollisionByExclusion([-1]);

    this.edgeWrap = new MapEdgeWrap(
      this,
      this.hiro,
      map.widthInPixels,
      map.heightInPixels,
    );

    this.music = this.sound.add("world_music", { volume: 0.2, loop: true });
    this.music.play({seek: 7});
    this.events.once("shutdown", () => this.music.stop());

    this.laptopZone = this.add.zone(593, 455, 40, 50);
    this.laptopZone.name = "laptop";
    this.laptopZone.type = "object";
    this.physics.add.existing(this.laptopZone);
    this.laptopZone.body.setAllowGravity(false);
    this.laptopZone.body.setImmovable(true);

    this.bedZone = this.add.zone(433, 463, 50, 70);
    this.bedZone.name = "bed";
    this.bedZone.type = "object";
    this.physics.add.existing(this.bedZone);
    this.bedZone.body.setAllowGravity(false);
    this.bedZone.body.setImmovable(true);

    this.flowerZone = this.add.zone(367, 440, 20, 40);
    this.flowerZone.name = "flower";
    this.flowerZone.type = "object";
    this.physics.add.existing(this.flowerZone);
    this.flowerZone.body.setAllowGravity(false);
    this.flowerZone.body.setImmovable(true);

    this.lampZone = this.add.zone(368, 530, 20, 40);
    this.lampZone.name = "lamp";
    this.lampZone.type = "object";
    this.physics.add.existing(this.lampZone);
    this.lampZone.body.setAllowGravity(false);
    this.lampZone.body.setImmovable(true);

    this.dialogueAction = new DialogueAction(this, this.hiro);
    this.hiro.setTargets([
      this.laptopZone,
      this.bedZone,
      this.flowerZone,
      this.lampZone,
    ]);
  }

  private interactWithObject(zoneName: string) {
    if (zoneName === "laptop" && !this.dialogueAction.active) {
      this.showLaptopScreen();
      return;
    }

    this.dialogueAction.talkFunc(zoneName);
  }

  changeScene(zoneName: string) {
    const destination: LocationName = zoneName === "Park" ? "Park" : "World";
    this.sound.play("door_sound");
    this.scene.start(destination, LOCATION_SPAWNS[destination]);
  }

  showLaptopScreen() {
    // Чтобы персонаж не мог двигаться во время затемнения.
    this.hiro.setVelocity(0);
    this.hiro.movePlayer = false;

    // Плавное затемнение за 300 мс.
    this.cameras.main.fadeOut(300, 0, 0, 0);

    this.time.delayedCall(300, () => {
      this.scene.start("LaptopScreen", {
        from: "World",
        x: this.hiro.x,
        y: this.hiro.y,
        side: this.hiro.facing,
      });
    });
  }

  update(time: number, delta: number): void {
    this.hiro.update(time, delta);
  }
}
