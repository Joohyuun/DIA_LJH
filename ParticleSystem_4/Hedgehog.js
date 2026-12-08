// 고슴도치 클래스 (플레이어/랜덤워커 공통)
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
