// ============================================================
//  "되돌릴 수 없는 시간에 저항하기" — 모래시계 파티클 아트
//
//  STEP 1 : 모래시계 형태 만들기
//    - 600 x 800 캔버스, 어두운 계열 배경
//    - 반투명 흰색 선으로 유리 느낌의 모래시계 외곽선
//    - 벽을 '선분 배열(walls)'로 따로 저장 → 다음 단계에서 입자 충돌에 사용
//    - 위쪽 칸 안에 정지 상태의 모래 입자 600개 (Particle 클래스)
// ============================================================


// ------------------------------------------------------------
// 1. 화면과 모래시계의 기본 수치
// ------------------------------------------------------------
const CANVAS_W = 600;
const CANVAS_H = 800;

// 모래시계의 기하 구조를 한 곳에서 관리한다.
// 위쪽은 역삼각형(넓은 입구 → 좁은 목), 아래쪽은 삼각형(좁은 목 → 넓은 바닥) 꼴이며,
// 목의 폭은 약 20px 이다.
const HG = {
  cx:        CANVAS_W / 2,  // 모래시계 중심 x
  topY:      120,           // 위쪽 유리 입구의 y
  neckY:     400,           // 목(가장 좁아지는 지점)의 y
  bottomY:   680,           // 아래쪽 유리 바닥의 y
  rimHalf:   170,           // 위/아래 입구의 절반 폭 (전체 340px)
  neckHalf:  10,            // 목의 절반 폭 (전체 20px)
};

const SAND_COUNT = 600;                            // 모래 입자 개수
const SAND_BASE  = { r: 216, g: 178, b: 120 };     // 따뜻한 모래색 기준값


// ------------------------------------------------------------
// 2. 전역 상태
// ------------------------------------------------------------
// walls : 모래시계 벽을 이루는 선분들의 배열
//         각 원소는 { a: p5.Vector, b: p5.Vector } 이고,
//         a → b 방향이 곧 벽의 진행 방향이다. (충돌 처리는 2단계에서)
let walls = [];

// particles : 모래 입자들
let particles = [];

// bgLayer : 배경의 어두운 방사형 그라데이션을 미리 그려 둔 그래픽 레이어
let bgLayer;


// ------------------------------------------------------------
// 3. p5 기본 세팅
// ------------------------------------------------------------
function setup() {
  createCanvas(CANVAS_W, CANVAS_H);
  pixelDensity(1);          // 고해상도 화면에서도 계산 부담을 일정하게 유지

  createBackgroundLayer();  // 배경 그라데이션 준비
  buildWalls();             // 모래시계 벽 선분 데이터 생성
  scatterSand();            // 위쪽 칸에 모래 입자 배치
}


function draw() {
  // (1) 배경
  image(bgLayer, 0, 0);

  // (2) 모래 입자 — 유리 뒤에 깔리는 느낌을 위해 외곽선보다 먼저 그린다
  for (const p of particles) {
    p.update();
    p.display();
  }

  // (3) 유리 외곽선
  drawGlass();
}


// ------------------------------------------------------------
// 4. 배경
// ------------------------------------------------------------
function createBackgroundLayer() {
  bgLayer = createGraphics(CANVAS_W, CANVAS_H);

  // 캔버스 중앙이 살짝 밝고 가장자리로 갈수록 어두워지는 방사형 그라데이션
  const ctx = bgLayer.drawingContext;
  const grad = ctx.createRadialGradient(
    HG.cx, HG.neckY, 40,      // 안쪽 원
    HG.cx, HG.neckY, 560      // 바깥쪽 원
  );
  grad.addColorStop(0.0, '#1c1f29');   // 중심부: 푸르스름한 어둠
  grad.addColorStop(0.55, '#111319');
  grad.addColorStop(1.0, '#07080b');   // 가장자리: 거의 검정

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}


// ------------------------------------------------------------
// 5. 모래시계 외곽선 좌표
// ------------------------------------------------------------
// 외곽선을 이루는 6개의 꼭짓점을 시계 방향으로 돌려준다.
// 위쪽 칸: (왼쪽 입구) → (오른쪽 입구) → (목 오른쪽)
// 아래쪽 칸: (목 오른쪽) → (오른쪽 바닥) → (왼쪽 바닥) → (목 왼쪽) → 다시 처음
function hourglassPoints() {
  const { cx, topY, neckY, bottomY, rimHalf, neckHalf } = HG;
  return [
    { x: cx - rimHalf,  y: topY },      // 0 : 위쪽 입구 왼쪽
    { x: cx + rimHalf,  y: topY },      // 1 : 위쪽 입구 오른쪽
    { x: cx + neckHalf, y: neckY },     // 2 : 목 오른쪽
    { x: cx + rimHalf,  y: bottomY },   // 3 : 아래쪽 바닥 오른쪽
    { x: cx - rimHalf,  y: bottomY },   // 4 : 아래쪽 바닥 왼쪽
    { x: cx - neckHalf, y: neckY },     // 5 : 목 왼쪽
  ];
}


// ------------------------------------------------------------
// 6. 벽 선분 데이터 (나중에 입자 충돌에 사용)
// ------------------------------------------------------------
// 유리를 구성하는 4개의 '기울어진 벽'만 선분으로 저장한다.
// 목 부분(5 → 2)은 모래가 통과해야 하는 곳이므로 일부러 벽에 넣지 않는다.
function buildWalls() {
  const pt = hourglassPoints();

  walls = [
    { a: createVector(pt[0].x, pt[0].y), b: createVector(pt[5].x, pt[5].y) }, // 왼쪽 위 벽
    { a: createVector(pt[1].x, pt[1].y), b: createVector(pt[2].x, pt[2].y) }, // 오른쪽 위 벽
    { a: createVector(pt[2].x, pt[2].y), b: createVector(pt[3].x, pt[3].y) }, // 오른쪽 아래 벽
    { a: createVector(pt[5].x, pt[5].y), b: createVector(pt[4].x, pt[4].y) }, // 왼쪽 아래 벽
  ];
}


// ------------------------------------------------------------
// 7. 유리 그리기
// ------------------------------------------------------------
function drawGlass() {
  const pt = hourglassPoints();
  const ctx = drawingContext;

  ctx.save();

  // 유리가 빛을 머금은 듯한 번짐 효과
  ctx.shadowBlur = 22;
  ctx.shadowColor = 'rgba(150, 195, 255, 0.35)';

  // (a) 두껍고 흐린 선 — 유리의 두께감
  noFill();
  stroke(255, 255, 255, 45);
  strokeWeight(3);
  strokeJoin(ROUND);
  beginShape();
  for (const p of pt) vertex(p.x, p.y);
  endShape(CLOSE);

  // (b) 얇고 밝은 선 — 유리의 하이라이트
  stroke(255, 255, 255, 135);
  strokeWeight(1.2);
  beginShape();
  for (const p of pt) vertex(p.x, p.y);
  endShape(CLOSE);

  // (c) 가운데 목을 가로지르는 얇은 유리 경계선
  stroke(255, 255, 255, 70);
  strokeWeight(1);
  line(HG.cx - HG.neckHalf, HG.neckY, HG.cx + HG.neckHalf, HG.neckY);

  ctx.restore();
}


// ------------------------------------------------------------
// 8. 모래 입자 배치 (이번 단계에서는 정지 상태)
// ------------------------------------------------------------
// 위쪽 칸의 높이에 따라 폭이 줄어드는 것을 고려해,
// 삼각형 내부에 균일하게 흩뿌린다.
function scatterSand() {
  particles = [];

  const { cx, topY, neckY, rimHalf, neckHalf } = HG;
  const margin = 3;      // 벽에 붙지 않도록 두는 여유 (입자 반지름 + 여백)
  let tries = 0;

  while (particles.length < SAND_COUNT && tries < SAND_COUNT * 300) {
    tries++;

    // 목 바로 위쪽 ~ 입구 아래쪽 사이에서 y를 뽑는다
    const y = random(topY + 8, neckY - 6);

    // 해당 높이에서 칸의 절반 폭을 선형 보간으로 구한다
    const t = (y - topY) / (neckY - topY);
    const halfW = lerp(rimHalf, neckHalf, t);

    const usable = halfW - margin;
    if (usable <= 1) continue;                 // 목 근처처럼 너무 좁으면 건너뜀

    const x = cx + random(-usable, usable);
    particles.push(new Particle(x, y));
  }
}


// ------------------------------------------------------------
// 9. 모래 입자 클래스
// ------------------------------------------------------------
class Particle {
  constructor(x, y) {
    // 위치 / 속도 / 가속도는 모두 p5.Vector 로 관리한다
    this.position = createVector(x, y);
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);

    this.diameter = random(4, 5);   // 지름 4~5px
    this.tint = this.pickSandColor();
  }

  // 입자마다 아주 조금씩 다른 따뜻한 모래색을 고른다
  pickSandColor() {
    const r = constrain(SAND_BASE.r + random(-22, 14), 0, 255);
    const g = constrain(SAND_BASE.g + random(-18, 12), 0, 255);
    const b = constrain(SAND_BASE.b + random(-20, 18), 0, 255);
    return color(r, g, b, 235);
  }

  // 1단계에서는 움직이지 않는다.
  // 2단계에서 이 자리에 중력 / 충돌 처리가 들어간다.
  update() {
    // this.velocity.add(this.acceleration);
    // this.position.add(this.velocity);
    // this.acceleration.mult(0);
  }

  display() {
    noStroke();
    fill(this.tint);
    circle(this.position.x, this.position.y, this.diameter);
  }
}
