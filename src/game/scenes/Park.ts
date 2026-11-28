import { Scene, Sound } from "phaser";
import parkJSON from "../assets/park.json";
import { LAYERS, SIZES, SPRITES, TILES } from "../utils/constants";
import { Hiro } from "../entities/hiro";
import { MapEdgeWrap } from "../utils/mapEdgeWrap";
import { FallingLeaves } from "../utils/fallingLeaves";
import {
  LOCATION_SPAWNS,
  type LocationName,
  type SceneSpawnData,
  type Side,
} from "../utils/travel";

export class Park extends Scene {
  private hiro?: Hiro;
  private spawnX = 480;
  private spawnY = 700;
  private spawnSide: Side = "up";
  private laptopZone;
  private music:
    | Sound.NoAudioSound
    | Sound.HTML5AudioSound
    | Sound.WebAudioSound;
  private edgeWrap?: MapEdgeWrap;
  private fallingLeaves?: FallingLeaves;

  constructor() {
    super("Park");
  }

  preload() {
    this.load.tilemapTiledJSON("park_map", parkJSON);
  }

  init(data: SceneSpawnData = {}) {
    this.spawnX = data.x ?? 304;
    this.spawnY = data.y ?? 270;
    this.spawnSide = data.side ?? "up";
  }

  create() {
    const map = this.make.tilemap({ key: "park_map" });

    const tileset = map.addTilesetImage(
      parkJSON.tilesets[0].name,
      TILES.GROUND,
      SIZES.TILES,
      SIZES.TILES,
    );
    const tileItemset = map.addTilesetImage(
      parkJSON.tilesets[1].name,
      TILES.INTERIOR,
      SIZES.TILES,
      SIZES.TILES,
    );
    const tileNatureset = map.addTilesetImage(
      parkJSON.tilesets[2].name,
      TILES.NATURE,
      SIZES.TILES,
      SIZES.TILES,
    );
    const tilePropset = map.addTilesetImage(
      parkJSON.tilesets[3].name,
      TILES.PROPS,
      SIZES.TILES,
      SIZES.TILES,
    );
    const tileGrassset = map.addTilesetImage(
      parkJSON.tilesets[4].name,
      TILES.GRASS,
      SIZES.TILES,
      SIZES.TILES,
    );

    map.createLayer(LAYERS.GROUND, tileset, 0, 0);
    const itemsLayer = map.createLayer(
      LAYERS.ITEMS,
      [tileItemset, tileNatureset, tilePropset],
      0,
      0,
    );
    map.createLayer(
      LAYERS.ITEMS_DOWN,
      [tilePropset, tileNatureset, tileGrassset, tileItemset],
      0,
      0,
    );

    this.hiro = new Hiro(
      this,
      this.spawnX,
      this.spawnY,
      SPRITES.HIRO,
      this.spawnSide,
      (zoneName) => this.changeScene(zoneName),
      () => this.showLaptopScreen(),
    );

    map.createLayer(
      LAYERS.ITEMS_UP,
      [tileItemset, tileNatureset, tilePropset],
      0,
      0,
    );

    this.cameras.main.startFollow(this.hiro);
    this.cameras.main.setZoom(2);
    this.cameras.main.setBackgroundColor("#060606");
    this.cameras.main.fadeIn(200, 0, 0, 0);

    this.fallingLeaves = new FallingLeaves(this);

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

    this.music = this.sound.add("park_music", { volume: 0.2, loop: true });
    this.music.play();
    this.events.once("shutdown", () => this.music.stop());

    this.laptopZone = this.add.zone(497, 745, 40, 50);
    this.laptopZone.name = "laptop";
    this.laptopZone.type = "object";
    this.physics.add.existing(this.laptopZone);
    this.laptopZone.body.setAllowGravity(false);
    this.laptopZone.body.setImmovable(true);

    this.hiro.setTargets([this.laptopZone]);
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
