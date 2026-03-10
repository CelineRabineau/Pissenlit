//Marche sur p5.js

let seeds = [];
let dandelions = [];
let wind;
let saveButton;

let scaleFactor = 1.5;

let dandelionTimer = 0;
let dandelionDelay = 180;

function setup() {
  createCanvas(windowWidth, windowHeight);
  wind = createVector(0, 0);

  saveButton = createButton('Save Image');
  saveButton.position(10, 10);
  saveButton.mousePressed(saveImage);
}

function draw() {
  background(240, 245, 255);

  wind.x = noise(frameCount * 0.02) * 0.2 - 0.1;
  wind.y = noise(frameCount * 0.02 + 200) * 0.1 - 0.05;

  if (dandelions.length === 0 && dandelionTimer <= 0) {
    addDandelion();
  }

  for (let dandelion of dandelions) {
    dandelion.update();
    dandelion.display();
  }

  for (let seed of seeds) {
    seed.applyWind(wind);
    seed.update();
    seed.display();
  }

  if (dandelions.length > 0) {
    let d = dandelions[0];
    if (d.isDead()) {
      dandelions = [];
      seeds = [];
      dandelionTimer = dandelionDelay;
    }
  }

  if (dandelionTimer > 0) {
    dandelionTimer--;
  }
}

function addDandelion() {
  let pos = createVector(width / 2, height / 2);
  let dandelion = new Dandelion(pos);
  dandelions.push(dandelion);
}

function saveImage() {
  saveCanvas('dandelion_scene_high_quality', 'png');
}

class Dandelion {
  constructor(position) {
    this.center = position.copy();
    this.baseY = height;
    this.currentStemHeight = 0;
    this.stemTarget = this.baseY - this.center.y;

    this.seeds = [];
    this.growthStage = 0;
    this.growthProgress = 0;
    this.growthSpeed = 0.01;

    this.dying = false;
    this.fadeOut = 255;
  }

  update() {
    if (!this.dying) {
      if (this.growthStage === 0) {
        this.growthProgress += this.growthSpeed;
        this.currentStemHeight = lerp(0, this.stemTarget, this.growthProgress);
        if (this.growthProgress >= 1) {
          this.growthStage = 1;
          this.growthProgress = 0;
        }
      } else if (this.growthStage === 1) {
        this.growthProgress += this.growthSpeed;
        if (this.growthProgress >= 1) {
          this.growthStage = 2;
          this.generateSeeds();
        }
      }
    }

    if (
      this.growthStage === 2 &&
      this.seeds.length > 0 &&
      this.seeds.every((s) => s.released && s.alpha <= 0)
    ) {
      this.dying = true;
    }

    if (this.dying) {
      this.fadeOut -= 2;
      if (this.fadeOut < 0) this.fadeOut = 0;
    }
  }

  generateSeeds() {
    this.seeds = [];
    seeds = [];

    let seedSpacing = 30 * scaleFactor;
    for (let i = 0; i < 100; i++) {
      let angle = map(i, 0, 100, 0, TWO_PI);
      let pos = p5.Vector.fromAngle(angle).mult(seedSpacing).add(this.center);
      let seed = new Seed(pos.x, pos.y, angle);
      this.seeds.push(seed);
      seeds.push(seed);
    }
  }

  display() {
    push();
    tint(255, this.fadeOut);

    // Stem
    stroke(80, 60, 40, this.fadeOut);
    strokeWeight(4 * scaleFactor);
    let topY = this.baseY - this.currentStemHeight;
    line(this.center.x, this.baseY, this.center.x, topY);

    if (this.growthStage >= 1) {
      // Head center
      fill(51, 183, 132, 200 * (this.fadeOut / 255));
      noStroke();
      ellipse(this.center.x, topY, 30 * scaleFactor, 30 * scaleFactor);
    }

    if (this.growthStage >= 2) {
      fill(255, 255, 255, 180 * (this.fadeOut / 255));
      noStroke();
      for (let i = 0; i < 100; i++) {
        let angle = map(i, 0, 100, 0, TWO_PI);
        let pos = p5.Vector.fromAngle(angle)
          .mult(30 * scaleFactor)
          .add(this.center.x, topY);
        ellipse(pos.x, pos.y, 3 * scaleFactor, 3 * scaleFactor);
      }
    }

    pop();
  }

  isDead() {
    return this.dying && this.fadeOut <= 0;
  }
}

class Seed {
  constructor(x, y, angle) {
    this.pos = createVector(x, y);
    this.origin = this.pos.copy();
    this.angle = angle;
    this.released = false;
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.alpha = 255;
  }

  applyWind(w) {
    if (this.released) {
      this.acc.add(w.copy().mult(random(0.5, 1.5)));
    }
  }

  update() {
    if (this.released) {
      this.acc.x += random(-0.05, 0.05);
      this.acc.y -= random(0.01, 0.03);
      this.vel.add(this.acc);
      this.vel.limit(2.5);
      this.pos.add(this.vel);
      this.alpha -= 0.5;
    } else if (random() < 0.005) {
      this.released = true;
    }
    this.acc.mult(0);
  }

  display() {
    stroke(120, 100, 80, this.alpha);
    strokeWeight(1 * scaleFactor);
    line(
      this.pos.x,
      this.pos.y,
      this.pos.x + cos(this.angle) * 12 * scaleFactor,
      this.pos.y + sin(this.angle) * 12 * scaleFactor
    );
    fill(255, 255, 255, this.alpha);
    noStroke();
    ellipse(this.pos.x, this.pos.y, 5 * scaleFactor, 5 * scaleFactor);
  }
}
