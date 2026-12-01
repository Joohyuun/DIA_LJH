// ============================================================
//  "되돌릴 수 없는 시간에 저항하기" — 모래시계 파티클 아트
//
//  STEP 1 : 모래시계 형태 만들기
//    - 600 x 800 캔버스, 어두운 계열 배경
//    - 반투명 흰색 선으로 유리 느낌의 모래시계 외곽선
//    - 벽을 '선분 배열(walls)'로 따로 저장 → 다음 단계에서 입자 충돌에 사용
//    - 위쪽 칸 안에 정지 상태의 모래 입자 600개 (Particle 클래스)
//
//  STEP 2 : 중력과 충돌
//    - applyForce() 로 매 프레임 아래 방향 중력(0, 0.15) 적용
//    - 공기 저항(0.98)으로 속도 감쇠
//    - 벽 선분 충돌 → 안쪽으로 밀어내고 벽에 닿은 속도 성분만 제거(미끄러짐)
//    - 바닥에 닿으면 멈춰서 쌓임
//    - 공간 격자(spatial grid)로 근처 입자끼리만 밀어내는 충돌 처리
//
//  STEP 3 : 마우스 상호작용 ("시간을 거스르는 저항")
//    - 누르고 있는 동안 반경 80px 안의 입자를 위로 밀어 올림
//    - 마우스에 가까울수록 강하고, 힘의 세기는 중력보다 조금 강한 정도
//    - 누르는 동안 힘의 범위를 반투명 원으로 표시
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
// 1-B. [2단계] 물리 상수
// ------------------------------------------------------------
const GRAVITY    = new p5.Vector(0, 0.15);  // 아래 방향 중력 (매 프레임 가속도에 더해짐)
const DRAG       = 0.98;                    // 공기 저항(감쇠) — 속도에 매 프레임 곱한다
const MAX_SPEED  = 5.0;                     // 최고 속도 제한 (한 프레임에 벽을 뚫지 않도록)
const GRID_CELL  = 6;                       // 공간 격자 한 칸의 크기(px). 입자 지름보다 조금 크게

let grid = new Map();                       // 공간 격자: "ix,iy" → 입자 인덱스 배열


// ------------------------------------------------------------
// 1-C. [3단계] 마우스 상호작용 상수
// ------------------------------------------------------------
const LIFT_RADIUS   = 80;      // 힘이 미치는 반경(px)
const LIFT_STRENGTH = 0.21;    // 중심에서의 힘 세기 — 중력(0.15)보다 조금 강하다
const LIFT_VEC      = new p5.Vector(0, 0);  // 매 프레임 재사용하는 힘 벡터(할당 줄이기)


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

  // [2단계] 입자끼리 겹치는지 검사하기 위해 근처 입자를 격자에 담아 둔다
  buildSpatialGrid();

  // [3단계] 마우스를 누르고 있는 동안 반경 안의 입자에 위쪽 힘을 가한다
  applyLiftForce();

  // (2) 모래 입자 — 물리 갱신
  //     update() → 입자끼리 충돌 → 벽/바닥 보정 순으로 처리하고,
  //     마지막에 벽 보정을 두어 어떤 경우에도 입자가 유리 밖으로 나가지 않게 한다.
  for (const p of particles) p.update();

  // [2단계] 입자끼리 겹치면 서로 밀어낸다 (근처 입자만 검사)
  resolveParticleCollisions();

  // [2단계] 벽에 닿으면 안쪽으로 밀어내고, 벽 방향으로는 미끄러지게 한다
  resolveWalls();

  // [2단계] 바닥에 닿으면 멈춰서 쌓이게 한다
  resolveFloor();

  // (3) 모래 입자 — 그리기 (유리 뒤에 깔리는 느낌을 위해 외곽선보다 먼저)
  for (const p of particles) p.display();

  // [3단계] 힘이 미치는 범위를 반투명 원으로 보여 준다
  drawLiftField();

  // (4) 유리 외곽선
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

  // ----------------------------------------------------------
  // [2단계] 힘을 가속도에 누적한다 (질량을 1로 보므로 F = a)
  //          force 벡터는 복사해서 더하므로 원본은 변하지 않는다.
  // ----------------------------------------------------------
  applyForce(force) {
    this.acceleration.add(force);
  }

  // ----------------------------------------------------------
  // [2단계] 중력 → 속도 → 감쇠 → 위치 순으로 적분한다
  // ----------------------------------------------------------
  update() {
    // (1) 매 프레임 아래 방향 중력
    this.applyForce(GRAVITY);

    // (2) 가속도를 속도에 반영
    this.velocity.add(this.acceleration);

    // (3) 공기 저항 — 속도에 0.98을 곱해 서서히 감쇠시킨다
    this.velocity.mult(DRAG);

    // (4) 너무 빨라지면 벽을 뚫고 지나갈 수 있으므로 속도를 제한
    if (this.velocity.magSq() > MAX_SPEED * MAX_SPEED) {
      this.velocity.setMag(MAX_SPEED);
    }

    // (5) 위치 이동
    this.position.add(this.velocity);

    // (6) 다음 프레임을 위해 가속도 초기화
    this.acceleration.mult(0);
  }

  display() {
    noStroke();
    fill(this.tint);
    circle(this.position.x, this.position.y, this.diameter);
  }
}


// ============================================================
//  [2단계] 물리 처리
// ============================================================

// ------------------------------------------------------------
// 10. 공간 격자 구성
// ------------------------------------------------------------
// 화면을 GRID_CELL 크기의 칸으로 나누고, 입자를 자기 칸에 담아 둔다.
// 충돌 검사할 때 이웃 몇 칸만 보면 되므로 600개를 전부 비교하지 않아도 된다.
function cellKey(ix, iy) {
  return ix + ',' + iy;
}

function buildSpatialGrid() {
  grid.clear();

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const key = cellKey(
      Math.floor(p.position.x / GRID_CELL),
      Math.floor(p.position.y / GRID_CELL)
    );

    let bucket = grid.get(key);
    if (!bucket) {
      bucket = [];
      grid.set(key, bucket);
    }
    bucket.push(i);
  }
}


// ------------------------------------------------------------
// 11. 입자끼리의 충돌
// ------------------------------------------------------------
// 같은 칸 + 이웃 4칸(오른쪽, 왼쪽아래, 아래, 오른쪽아래)만 검사해서
// 모든 입자 쌍을 정확히 한 번씩만 처리한다.
function resolveParticleCollisions() {
  const neighbors = [[1, 0], [-1, 1], [0, 1], [1, 1]];

  for (const [key, bucket] of grid) {
    const comma = key.indexOf(',');
    const ix = Number(key.slice(0, comma));
    const iy = Number(key.slice(comma + 1));

    // (a) 같은 칸 안의 입자끼리
    for (let a = 0; a < bucket.length; a++) {
      for (let b = a + 1; b < bucket.length; b++) {
        collidePair(bucket[a], bucket[b]);
      }
    }

    // (b) 이웃 칸의 입자와
    for (const [dx, dy] of neighbors) {
      const other = grid.get(cellKey(ix + dx, iy + dy));
      if (!other) continue;
      for (const i of bucket) {
        for (const j of other) collidePair(i, j);
      }
    }
  }
}


// 두 입자가 겹쳐 있으면 위치를 살짝 밀어내고,
// 서로 파고드는 속도와 접선 방향 미끄러짐을 줄인다.
function collidePair(i, j) {
  const a = particles[i];
  const b = particles[j];

  const minDist = (a.diameter + b.diameter) * 0.5;   // 두 반지름의 합

  let dx = b.position.x - a.position.x;
  let dy = b.position.y - a.position.y;
  const d2 = dx * dx + dy * dy;
  if (d2 >= minDist * minDist) return;               // 닿지 않았으면 무시

  let d = Math.sqrt(d2);
  if (d < 0.0001) {                                  // 완전히 겹친 예외 상황
    dx = random(-1, 1);
    dy = random(-1, 1);
    d = Math.hypot(dx, dy) || 1;
  }

  const nx = dx / d;          // 충돌 법선 (a → b)
  const ny = dy / d;
  const overlap = minDist - d;

  // (1) 위치 보정 — 겹친 만큼 서로 반대 방향으로 살짝 민다.
  //     0.4씩(합 0.8)만 보정해 급격한 튕김을 막는다.
  const corr = overlap * 0.4;
  a.position.x -= nx * corr;
  a.position.y -= ny * corr;
  b.position.x += nx * corr;
  b.position.y += ny * corr;

  // (2) 법선 방향 상대 속도 제거 — 서로 파고들지 않게 한다 (살짝 반발)
  const vn = (b.velocity.x - a.velocity.x) * nx + (b.velocity.y - a.velocity.y) * ny;
  if (vn < 0) {
    const imp = vn * 0.5 * 0.9;
    a.velocity.x += nx * imp;
    a.velocity.y += ny * imp;
    b.velocity.x -= nx * imp;
    b.velocity.y -= ny * imp;
  }

  // (3) 접선 방향 마찰 — 쌓인 모래가 흘러내리지 않도록 미끄러짐을 줄인다
  const tx = -ny;
  const ty = nx;
  const vt = (b.velocity.x - a.velocity.x) * tx + (b.velocity.y - a.velocity.y) * ty;
  const fric = vt * 0.06;
  a.velocity.x += tx * fric;
  a.velocity.y += ty * fric;
  b.velocity.x -= tx * fric;
  b.velocity.y -= ty * fric;
}


// ------------------------------------------------------------
// 12. 벽 충돌
// ------------------------------------------------------------
// 각 벽 선분에 대해 '안쪽 방향' 노멀을 구하고,
// 입자가 벽에 닿거나 뚫고 나갔으면 안쪽으로 밀어낸다.
// 속도는 벽으로 파고드는 성분만 제거하므로 벽을 따라 미끄러진다.
function resolveWalls() {
  // (a) 벽마다 안쪽 방향 단위 노멀을 미리 계산
  //     모든 벽은 가운데 축(x = HG.cx)을 기준으로 안쪽이 결정된다.
  const normals = [];
  for (const w of walls) {
    const dx = w.b.x - w.a.x;
    const dy = w.b.y - w.a.y;
    const len = Math.hypot(dx, dy) || 1;

    let nx = -dy / len;
    let ny = dx / len;

    const midX = (w.a.x + w.b.x) * 0.5;
    if ((midX < HG.cx && nx < 0) || (midX > HG.cx && nx > 0)) {
      nx = -nx;
      ny = -ny;
    }
    normals.push({ nx, ny });
  }

  // (b) 입자마다 가장 가까운 벽 지점을 찾아 보정
  for (const p of particles) {
    const limit = p.diameter * 0.5 + 0.5;   // 벽과 유지해야 하는 최소 간격

    for (let k = 0; k < walls.length; k++) {
      const w = walls[k];
      const n = normals[k];

      const ax = w.a.x;
      const ay = w.a.y;
      const dx = w.b.x - ax;
      const dy = w.b.y - ay;
      const lenSq = dx * dx + dy * dy || 1;

      // 선분 위에서 입자와 가장 가까운 점의 위치 비율 t
      let t = ((p.position.x - ax) * dx + (p.position.y - ay) * dy) / lenSq;
      const isInterior = t > 0 && t < 1;      // 선분 '안쪽'에 수직으로 떨어지는가
      t = constrain(t, 0, 1);

      const qx = ax + dx * t;                 // 선분 위의 가장 가까운 점
      const qy = ay + dy * t;

      if (isInterior) {
        // 벽의 안쪽 방향 거리. 음수면 벽을 뚫고 바깥으로 나간 상태다.
        const dist = (p.position.x - qx) * n.nx + (p.position.y - qy) * n.ny;

        if (dist < limit) {
          const push = limit - dist;
          p.position.x += n.nx * push;
          p.position.y += n.ny * push;

          // 벽으로 향하는 속도 성분만 제거 → 나머지는 벽을 따라 흐른다
          const vn = p.velocity.x * n.nx + p.velocity.y * n.ny;
          if (vn < 0) {
            p.velocity.x -= n.nx * vn;
            p.velocity.y -= n.ny * vn;
          }

          // 유리에 닿은 마찰 — 미끄러지는 속도를 조금씩 줄인다
          p.velocity.mult(0.9);
        }
      } else {
        // 목 모서리·바닥 모서리처럼 선분 끝 근처: 모서리에서 바깥으로 밀어낸다
        const ex = p.position.x - qx;
        const ey = p.position.y - qy;
        const d = Math.hypot(ex, ey);

        if (d < limit && d > 0.0001) {
          const ux = ex / d;
          const uy = ey / d;
          const push = limit - d;
          p.position.x += ux * push;
          p.position.y += uy * push;

          const vn = p.velocity.x * ux + p.velocity.y * uy;
          if (vn < 0) {
            p.velocity.x -= ux * vn;
            p.velocity.y -= uy * vn;
          }
        }
      }
    }
  }
}


// ------------------------------------------------------------
// 13. 바닥 충돌
// ------------------------------------------------------------
// 아래쪽 유리 바닥(y = HG.bottomY)에 닿으면 그 위에 멈춰 서서 쌓인다.
function resolveFloor() {
  const floorY = HG.bottomY;

  for (const p of particles) {
    const limit = floorY - p.diameter * 0.5;

    if (p.position.y > limit) {
      p.position.y = limit;                 // 바닥 위로 올려 놓는다

      if (p.velocity.y > 0) {
        p.velocity.y = 0;                   // 떨어지던 속도를 없애 멈춘다
      }
      p.velocity.x *= 0.85;                 // 바닥 마찰
    }
  }
}


// ============================================================
//  [3단계] 마우스 상호작용 — "시간을 거스르는 저항"
// ============================================================

// ------------------------------------------------------------
// 14. 들어올리는 힘
// ------------------------------------------------------------
// 마우스를 누르고 있는 동안, 반경 LIFT_RADIUS 안의 입자에게
// 위쪽 방향 힘을 준다. 마우스에 가까울수록 강하고 멀수록 약해진다.
// 중심에서의 힘(0.21)은 중력(0.15)보다 조금 셀 뿐이라,
// 모래는 천천히 떠오르고 손을 떼면 곧바로 다시 가라앉는다.
function applyLiftForce() {
  if (!mouseIsPressed) return;      // 누르고 있지 않으면 힘은 0

  const r2 = LIFT_RADIUS * LIFT_RADIUS;

  for (const p of particles) {
    const dx = p.position.x - mouseX;
    const dy = p.position.y - mouseY;
    const d2 = dx * dx + dy * dy;
    if (d2 > r2) continue;          // 반경 밖은 건너뜀

    // 거리 비율 0(중심) ~ 1(가장자리)
    const t = Math.sqrt(d2) / LIFT_RADIUS;

    // 중심에서 1, 가장자리에서 0 으로 부드럽게 줄어드는 계수
    const falloff = 1 - t * t;

    // 위쪽 방향 힘만 준다 (중력보다 조금 강한 값 × 거리 계수)
    LIFT_VEC.set(0, -LIFT_STRENGTH * falloff);
    p.applyForce(LIFT_VEC);
  }
}


// ------------------------------------------------------------
// 15. 힘의 범위 표시
// ------------------------------------------------------------
// 누르고 있는 동안 마우스 위치에 반투명한 원을 그려
// 어디까지 힘이 닿는지 보여 준다.
function drawLiftField() {
  if (!mouseIsPressed) return;

  push();

  // (a) 옅게 채운 내부 — 힘이 스며드는 영역
  noStroke();
  fill(170, 205, 255, 10);
  circle(mouseX, mouseY, LIFT_RADIUS * 2);

  // (b) 범위를 알려 주는 경계 원
  noFill();
  stroke(185, 215, 255, 95);
  strokeWeight(1.4);
  circle(mouseX, mouseY, LIFT_RADIUS * 2);

  // (c) 중심점
  noStroke();
  fill(210, 230, 255, 50);
  circle(mouseX, mouseY, 6);

  pop();
}
