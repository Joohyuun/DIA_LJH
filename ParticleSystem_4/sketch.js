// 두 마리의 고슴도치가 서로 가까이 못 가게 만드는 예제 + 목숨(HP) 시스템
// - 파란 고슴도치: 랜덤워커(혼자 천천히 돌아다님)
// - 주황 고슴도치: 마우스를 따라다님(내가 조종)
// - 마우스를 길게 누르면: 내 고슴도치 가시가 길어져서 공격!
//
// [목숨 규칙]
// 1) 가시에 닿을 만큼 너무 가까우면 -> 둘 다 목숨 감소
// 2) 너무 멀리 떨어져도 -> 둘 다 목숨 감소
// 3) 적정 거리를 유지하면 -> 둘 다 목숨이 천천히 회복

let hedgehogs = [];
let player; // 내가 조종하는 고슴도치
let ai;     // 랜덤워커 고슴도치
let gameOver = false;
let statusMessage = "";

function setup() {
  createCanvas(800, 500);
  textFont('sans-serif');
  resetGame();
}

function resetGame() {
  hedgehogs = [];

  // 고슴도치 2마리 만들기 (x, y, 색, 내가조종하는지, 이름)
  ai = new Hedgehog(200, 260, color(120, 200, 255), false, "파란 고슴도치");
  player = new Hedgehog(600, 260, color(255, 170, 120), true, "주황 고슴도치");

  hedgehogs.push(ai);
  hedgehogs.push(player);

  gameOver = false;
  statusMessage = "";
}

function draw() {
  background(40);

  // 안내 문구
  fill(255);
  noStroke();
  textSize(16);
  text('주황 고슴도치: 마우스를 따라 움직여요 / 마우스 꾹 누르면 가시 공격!', 20, 28);
  textSize(13);
  fill(210);
  text('목숨 규칙: 너무 가까우면(가시 공격) 감소, 너무 멀어도 감소, 적정 거리 유지하면 회복', 20, 50);
  text('R 키: 다시 시작', 20, 68);

  // 마우스를 누르고 있으면 내 고슴도치 가시 길이 증가 (공격)
  if (!gameOver && mouseIsPressed) {
    player.targetSpineLen = 70; // 길게!
  } else {
    player.targetSpineLen = 28; // 기본 길이
  }

  if (!gameOver) {
    // 각 고슴도치 움직이기
    for (let h of hedgehogs) {
      h.update();
    }

    // 서로 밀어내기 (가시 때문에 가까이 못 감)
    // 두 번 계산하면 더 단단하게 막을 수 있어요
    keepApart(ai, player);
    keepApart(ai, player);

    // 화면 밖으로 나가지 않게 다시 한 번 정리
    for (let h of hedgehogs) {
      h.pos.x = constrain(h.pos.x, h.bodyR + 10, width - h.bodyR - 10);
      h.pos.y = constrain(h.pos.y, h.bodyR + 90, height - h.bodyR - 10);
    }

    // 거리 상태에 따라 목숨(HP) 변화
    updateHealth();
  }

  // 두 고슴도치 사이 거리 선(보기 쉽게)
  drawDistanceLine();

  // 고슴도치 그리기
  for (let h of hedgehogs) {
    h.show();
  }

  // HP 바와 상태 표시
  drawUI();

  // 게임 오버 표시
  if (gameOver) {
    fill(0, 0, 0, 150);
    noStroke();
    rect(0, 0, width, height);

    fill(255);
    textAlign(CENTER, CENTER);
    textSize(36);
    text('게임 오버!', width / 2, height / 2 - 20);
    textSize(18);
    text('누군가의 목숨이 0이 되었어요. R 키를 눌러 다시 시작하세요.', width / 2, height / 2 + 20);
    textAlign(LEFT, BASELINE);
  }
}

// 거리 상태에 따라 목숨을 줄이거나 회복하는 함수
function updateHealth() {
  let d = dist(ai.pos.x, ai.pos.y, player.pos.x, player.pos.y);

  // 가시가 닿는 거리 (이 거리보다 가까우면 가시에 찔린 상태)
  let dangerDist = ai.bodyR + ai.spineLen + player.bodyR + player.spineLen;

  // 너무 먼 거리 (이보다 멀면 외로워서(?) 목숨 감소)
  let tooFarDist = 330;

  if (d < dangerDist) {
    // 1) 가시에 공격당함: 둘 다 목숨 감소
    ai.hp -= 0.35;
    player.hp -= 0.35;
    statusMessage = "가시에 찔렸어요! 너무 가까워요 (목숨 감소)";
  } else if (d > tooFarDist) {
    // 2) 너무 멀리 떨어짐: 둘 다 목숨 감소
    ai.hp -= 0.2;
    player.hp -= 0.2;
    statusMessage = "너무 멀어요! (목숨 감소)";
  } else {
    // 3) 적정 거리 유지: 목숨 회복
    ai.hp += 0.12;
    player.hp += 0.12;
    statusMessage = "적정 거리 유지 중! (목숨 회복)";
  }

  // HP는 0 ~ 최대값 사이로만 유지
  ai.hp = constrain(ai.hp, 0, ai.maxHp);
  player.hp = constrain(player.hp, 0, player.maxHp);

  // 누군가 목숨이 0이면 게임 오버
  if (ai.hp <= 0 || player.hp <= 0) {
    gameOver = true;
  }
}

// 두 고슴도치가 서로 너무 붙지 못하게 밀어내는 함수
// (몸통은 겹치지 않게 하지만, 가시는 닿을 수 있어요 = 공격 가능)
function keepApart(a, b) {
  let dx = b.pos.x - a.pos.x;
  let dy = b.pos.y - a.pos.y;
  let d = sqrt(dx * dx + dy * dy);

  // 몸통끼리 겹치지 않게 하는 최소 거리 (가시 길이는 포함하지 않음)
  let minDist = a.bodyR + b.bodyR + 12;

  // 너무 가까우면 서로 반대 방향으로 밀기
  if (d < minDist && d > 0) {
    let overlap = (minDist - d) / 2;
    let nx = dx / d; // 방향(정규화)
    let ny = dy / d;

    // 둘 다 살짝 밀어냄
    a.pos.x -= nx * overlap;
    a.pos.y -= ny * overlap;
    b.pos.x += nx * overlap;
    b.pos.y += ny * overlap;

    // AI는 부딪히면 방향을 바꿔서 도망가는 느낌
    a.vel.x -= nx * 0.5;
    a.vel.y -= ny * 0.5;
  } else if (d === 0) {
    // 완전히 겹쳤을 때 안전장치
    b.pos.x += 1;
  }
}

// 두 고슴도치 사이 거리와 기준선을 보여주는 함수
function drawDistanceLine() {
  let d = dist(ai.pos.x, ai.pos.y, player.pos.x, player.pos.y);
  let dangerDist = ai.bodyR + ai.spineLen + player.bodyR + player.spineLen;
  let tooFarDist = 330;

  // 가운데 연결선
  stroke(255, 255, 255, 80);
  strokeWeight(1);
  line(ai.pos.x, ai.pos.y, player.pos.x, player.pos.y);

  // 거리 숫자
  let midX = (ai.pos.x + player.pos.x) / 2;
  let midY = (ai.pos.y + player.pos.y) / 2;
  noStroke();
  fill(255);
  textSize(12);
  textAlign(CENTER, CENTER);
  text("거리 " + floor(d), midX, midY - 10);
  textAlign(LEFT, BASELINE);

  // 화면 아래에 거리 기준 안내
  noStroke();
  fill(230);
  textSize(12);
  text("가시 위험 거리: " + floor(dangerDist) + " 이하", 20, height - 36);
  text("적정 거리: " + floor(dangerDist) + " ~ " + tooFarDist, 20, height - 20);
  text("너무 먼 거리: " + tooFarDist + " 이상", 260, height - 20);
}

// HP 바와 상태 메시지 그리기
function drawUI() {
  // 상태 메시지
  noStroke();
  fill(255);
  textSize(14);
  text("상태: " + statusMessage, 20, 92);

  // 각 고슴도치 HP 바
  drawHpBar(20, 110, ai);
  drawHpBar(420, 110, player);
}

function drawHpBar(x, y, h) {
  let barW = 320;
  let barH = 18;

  // 이름과 숫자
  noStroke();
  fill(255);
  textSize(13);
  text(h.name + " HP: " + floor(h.hp) + " / " + h.maxHp, x, y - 6);

  // 바 배경
  fill(80);
  rect(x, y, barW, barH, 6);

  // HP 비율
  let hpW = map(h.hp, 0, h.maxHp, 0, barW);

  // HP 색 (많으면 초록, 적으면 빨강)
  let c = lerpColor(color(220, 70, 70), color(90, 220, 120), h.hp / h.maxHp);
  fill(c);
  rect(x, y, hpW, barH, 6);

  // 테두리
  noFill();
  stroke(255, 120);
  rect(x, y, barW, barH, 6);
}

function keyPressed() {
  if (key === 'r' || key === 'R') {
    resetGame();
  }
}

// ---------------------------
// 고슴도치 클래스
// ---------------------------
class Hedgehog {
  constructor(x, y, bodyColor, isPlayer, name) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.bodyR = 26;           // 몸통 크기
    this.spineLen = 28;        // 현재 가시 길이
    this.targetSpineLen = 28;  // 목표 가시 길이(부드럽게 변함)
    this.bodyColor = bodyColor;
    this.isPlayer = isPlayer;
    this.name = name;

    // 목숨(HP)
    this.maxHp = 100;
    this.hp = 100;

    // 현재 파일의 ParticleSystem을 "가시" 관리용으로 사용
    this.spines = new ParticleSystem(this.pos);

    // 랜덤워커용 타이머
    this.walkTimer = 0;
  }

  update() {
    if (this.isPlayer) {
      this.moveAsPlayer();
    } else {
      this.moveAsRandomWalker();
    }

    // 화면 밖으로 나가지 않게 막기
    this.pos.x = constrain(this.pos.x, this.bodyR + 10, width - this.bodyR - 10);
    this.pos.y = constrain(this.pos.y, this.bodyR + 90, height - this.bodyR - 10);

    // 가시 길이를 목표값으로 부드럽게 변화
    this.spineLen = lerp(this.spineLen, this.targetSpineLen, 0.1);

    // 가시 파티클 계속 추가 (가시가 살아있는 느낌)
    this.spines.addParticle(this.bodyR, this.spineLen);
  }

  moveAsRandomWalker() {
    // 일정 시간마다 랜덤하게 방향을 살짝 바꿈
    this.walkTimer++;
    if (this.walkTimer > 20) {
      this.vel.x += random(-0.6, 0.6);
      this.vel.y += random(-0.6, 0.6);
      this.walkTimer = 0;
    }

    // 너무 빨라지지 않게 속도 제한 (천천히)
    this.vel.limit(1.2);

    // 위치 이동
    this.pos.add(this.vel);

    // 벽에 닿으면 안쪽으로 방향 전환
    if (this.pos.x <= this.bodyR + 10 || this.pos.x >= width - this.bodyR - 10) {
      this.vel.x *= -1;
    }
    if (this.pos.y <= this.bodyR + 90 || this.pos.y >= height - this.bodyR - 10) {
      this.vel.y *= -1;
    }
  }

  moveAsPlayer() {
    // 마우스를 향해 부드럽게 따라가기
    let target = createVector(mouseX, mouseY);
    let dir = p5.Vector.sub(target, this.pos);
    let d = dir.mag();

    if (d > 2) {
      dir.normalize();
      // 마우스가 멀수록 조금 더 빠르게, 하지만 최대 속도 제한
      let speed = min(d * 0.03, 2.5);
      dir.mult(speed);
      this.pos.add(dir);
    }
  }

  show() {
    // 1) 가시(파티클) 먼저 그리기
    this.spines.run();

    // 2) 몸통 그리기
    stroke(60);
    strokeWeight(2);
    fill(this.bodyColor);
    ellipse(this.pos.x, this.pos.y, this.bodyR * 2, this.bodyR * 2);

    // 3) 얼굴(눈/코) - 귀여운 포인트
    // 눈
    fill(40);
    noStroke();
    let eyeOffsetX = this.isPlayer ? -5 : 5; // 바라보는 방향 느낌
    circle(this.pos.x + eyeOffsetX - 4, this.pos.y - 4, 4);
    circle(this.pos.x + eyeOffsetX + 4, this.pos.y - 4, 4);

    // 코
    fill(80, 50, 40);
    circle(this.pos.x + eyeOffsetX, this.pos.y + 3, 5);

    // 4) 내 고슴도치일 때 공격 상태 표시
    if (this.isPlayer && mouseIsPressed) {
      noFill();
      stroke(255, 220, 120, 180);
      strokeWeight(2);
      ellipse(this.pos.x, this.pos.y, (this.bodyR + this.spineLen) * 2);
    }

    // 이름 표시
    noStroke();
    fill(255);
    textSize(12);
    textAlign(CENTER, CENTER);
    text(this.name, this.pos.x, this.pos.y - this.bodyR - this.spineLen - 10);
    textAlign(LEFT, BASELINE);
  }
}
