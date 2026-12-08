// 두 마리의 고슴도치가 서로 가까이 못 가게 만드는 예제
// - 파란 고슴도치: 랜덤워커(혼자 천천히 돌아다님)
// - 주황 고슴도치: 마우스를 따라다님(내가 조종)
// - 마우스를 길게 누르면: 내 고슴도치 가시가 길어져서 먼저 공격!

let hedgehogs = [];
let player; // 내가 조종하는 고슴도치
let ai;     // 랜덤워커 고슴도치

function setup() {
  createCanvas(800, 500);

  // 고슴도치 2마리 만들기 (x, y, 색, 내가조종하는지)
  ai = new Hedgehog(200, 250, color(120, 200, 255), false);
  player = new Hedgehog(600, 250, color(255, 170, 120), true);

  hedgehogs.push(ai);
  hedgehogs.push(player);

  textFont('sans-serif');
}

function draw() {
  background(40);

  // 안내 문구
  fill(255);
  noStroke();
  textSize(16);
  text('주황 고슴도치: 마우스를 따라 움직여요', 20, 28);
  text('마우스를 꾹 누르면 가시가 길어져서 공격!', 20, 50);
  textSize(13);
  fill(200);
  text('파란 고슴도치는 랜덤워커처럼 천천히 걸어다녀요. 가시 때문에 서로에게 가까이 못 가요.', 20, 72);

  // 마우스를 누르고 있으면 내 고슴도치 가시 길이 증가 (공격)
  if (mouseIsPressed) {
    player.targetSpineLen = 70; // 길게!
  } else {
    player.targetSpineLen = 28; // 기본 길이
  }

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

  // 고슴도치 그리기
  for (let h of hedgehogs) {
    h.show();
  }
}

// 두 고슴도치가 서로의 가시 영역에 들어오지 못하게 밀어내는 함수
function keepApart(a, b) {
  let dx = b.pos.x - a.pos.x;
  let dy = b.pos.y - a.pos.y;
  let d = sqrt(dx * dx + dy * dy);

  // 최소 거리 = (몸통반지름 + 가시길이) 합 + 여유
  let minDist = (a.bodyR + a.spineLen) + (b.bodyR + b.spineLen) + 10;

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

// ---------------------------
// 고슴도치 클래스
// ---------------------------
class Hedgehog {
  constructor(x, y, bodyColor, isPlayer) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.bodyR = 26;           // 몸통 크기
    this.spineLen = 28;        // 현재 가시 길이
    this.targetSpineLen = 28;  // 목표 가시 길이(부드럽게 변함)
    this.bodyColor = bodyColor;
    this.isPlayer = isPlayer;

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
  }
}
