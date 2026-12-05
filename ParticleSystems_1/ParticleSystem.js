// =====================================================
// ParticleSystem.js
// 모래 알갱이 "여러 개"를 모아서 관리하는 파일입니다.
// - 모래를 만들고
// - 중력을 주고
// - 벽/바닥/다른 모래와 부딪히게 하고
// - 마우스로 만졌을 때 밀어 내고
// - 모래시계 그림도 그립니다.
// =====================================================

class ParticleSystem {
  constructor() {
    // 모래 알갱이들을 담아 둘 배열(목록)
    this.particles = [];

    // 시간이 흐르고 있는지(모래가 떨어지는 중인지) 저장하는 값
    this.isFlowing = false;

    // ----- 모래시계 모양을 정하는 숫자들 -----
    this.centerX = width / 2; // 모래시계 가운데 x 위치

    this.topY = 100;          // 모래시계 맨 위 y 위치
    this.neckY = 340;         // 모래시계 목(가운데 좁은 곳) y 위치
    this.bottomY = 580;       // 모래시계 맨 아래 y 위치

    this.topHalfWidth = 180;  // 위/아래의 넓은 부분 반쪽 너비
    this.neckHalfWidth = 9;   // 목의 반쪽 너비 (전체 폭은 약 18px, 좁아서 모래가 천천히 나옴)

    // 중력: 아래 방향으로 당기는 힘
    // 숫자가 작을수록 천천히 떨어집니다
    this.gravity = createVector(0, 0.08);

    // 모래 개수 (숫자를 바꾸면 모래 양이 달라집니다)
    this.sandCount = 380;

    // 처음에 위쪽 칸에 모래를 채워 둡니다
    this.fillTopWithSand(this.sandCount);
  }

  // 위쪽 칸에 모래 알갱이를 count개 만드는 함수
  fillTopWithSand(count) {
    let made = 0;     // 지금까지 만든 개수
    let tries = 0;    // 너무 오래 반복하지 않도록 시도 횟수도 세기

    while (made < count && tries < count * 200) {
      tries++;

      // 위쪽 칸 안에서 무작위 위치 하나 뽑기
      let x = random(this.centerX - this.topHalfWidth, this.centerX + this.topHalfWidth);
      let y = random(this.topY + 10, this.neckY - 10);

      // 그 위치가 모래시계 안쪽인지 확인하기
      let limit = this.getHalfWidth(y) - 4; // 벽에서 조금 떨어뜨리기
      if (abs(x - this.centerX) < limit) {
        this.particles.push(new Particle(x, y));
        made++;
      }
    }
  }

  // 스페이스바를 눌렀을 때 시간 흐름을 켜고 끄는 함수
  toggleFlow() {
    this.isFlowing = !this.isFlowing;
  }

  // 리셋 함수: 모래를 다시 위쪽에 채우고, 시간을 멈춥니다
  reset() {
    this.particles = [];              // 기존 모래를 모두 비우기
    this.isFlowing = false;           // 시간 멈추기
    this.fillTopWithSand(this.sandCount); // 위쪽에 다시 채우기
  }

  // y 위치에 따라 모래시계 안쪽 반쪽 너비를 알려주는 함수
  // (위쪽은 점점 좁아지고, 아래쪽은 다시 넓어집니다)
  getHalfWidth(y) {
    // 위쪽 칸(역삼각형)
    if (y < this.neckY) {
      let amount = map(y, this.topY, this.neckY, 0, 1);
      return lerp(this.topHalfWidth, this.neckHalfWidth, amount);
    }

    // 아래쪽 칸(삼각형)
    let amount = map(y, this.neckY, this.bottomY, 0, 1);
    return lerp(this.neckHalfWidth, this.topHalfWidth, amount);
  }

  // 마우스로 모래를 만지는 함수
  // 마우스 가까이에 있는 모래 알갱이를 바깥쪽으로 살짝 밀어 냅니다.
  touchSand(mx, my) {
    let touchRadius = 25; // 마우스 주변에서 모래가 반응하는 범위

    for (let p of this.particles) {
      // 마우스와 모래 알갱이 사이의 거리 계산
      let dx = p.position.x - mx;
      let dy = p.position.y - my;
      let distance = sqrt(dx * dx + dy * dy);

      // 마우스에 충분히 가까운 모래만 밀기
      if (distance < touchRadius && distance > 0) {
        // 마우스에서 멀어지는 방향으로 힘 만들기
        let pushX = (dx / distance) * 0.6;
        let pushY = (dy / distance) * 0.6;

        // 가까울수록 더 세게 밀리게 하기
        let strength = 1 - distance / touchRadius;
        p.applyForce(createVector(pushX * strength, pushY * strength));
      }
    }
  }

  // 모래 전체를 한 번 실행하는 함수 (매 프레임 호출됨)
  run() {
    // 모든 모래 알갱이에 대해 움직임 계산
    for (let p of this.particles) {
      // 시간이 흐를 때만(스페이스바로 켰을 때만) 중력을 줍니다
      if (this.isFlowing) {
        p.applyForce(this.gravity);
      }

      // 위치 업데이트 (중력, 마우스로 민 힘 등이 여기서 반영됩니다)
      p.update();
    }

    // 서로 겹치면 살짝 밀어내기 (모래가 쌓이게 보이도록)
    this.separateParticles();

    // 벽과 바닥에 닿으면 안으로 밀어내기
    this.keepInsideGlass();

    // 움직임 계산이 끝난 뒤, 모래를 화면에 그립니다
    for (let p of this.particles) {
      p.show();
    }
  }

  // 모래 알갱이끼리 너무 가까우면 서로 밀어내는 함수
  separateParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        let a = this.particles[i];
        let b = this.particles[j];

        let dx = b.position.x - a.position.x;
        let dy = b.position.y - a.position.y;
        let distance = sqrt(dx * dx + dy * dy);
        let minDistance = a.radius + b.radius;

        // 두 알갱이가 겹쳤을 때만 밀어냅니다
        if (distance < minDistance && distance > 0) {
          let push = (minDistance - distance) / 2;
          let moveX = (dx / distance) * push;
          let moveY = (dy / distance) * push;

          a.position.x -= moveX;
          a.position.y -= moveY;
          b.position.x += moveX;
          b.position.y += moveY;
        }
      }
    }
  }

  // 모래가 유리 밖으로 나가지 않게 막는 함수
  keepInsideGlass() {
    for (let p of this.particles) {
      // 1) 바닥 처리: 바닥보다 아래로 가면 올려 놓기
      let floorY = this.bottomY - p.radius;
      if (p.position.y > floorY) {
        p.position.y = floorY;
        p.velocity.y = 0;
        p.velocity.x *= 0.8; // 바닥에서 살짝 미끄러지다 멈춤
      }

      // 2) 천장 처리: 너무 위로 나가면 내려 놓기
      let ceilingY = this.topY + p.radius;
      if (p.position.y < ceilingY) {
        p.position.y = ceilingY;
        p.velocity.y = 0;
      }

      // 3) 좌우 벽 처리: 현재 높이에서 허용되는 너비 안으로 밀어넣기
      let halfWidth = this.getHalfWidth(p.position.y) - p.radius;
      let leftLimit = this.centerX - halfWidth;
      let rightLimit = this.centerX + halfWidth;

      if (p.position.x < leftLimit) {
        p.position.x = leftLimit;
        p.velocity.x *= 0.3; // 벽에 닿으면 옆 방향 속도 줄이기
      }

      if (p.position.x > rightLimit) {
        p.position.x = rightLimit;
        p.velocity.x *= 0.3;
      }
    }
  }

  // 모래시계 유리(외곽선) 그리기
  drawHourglass() {
    // 모래시계 꼭짓점 6개를 순서대로 연결합니다
    let leftTop = createVector(this.centerX - this.topHalfWidth, this.topY);
    let rightTop = createVector(this.centerX + this.topHalfWidth, this.topY);
    let rightNeck = createVector(this.centerX + this.neckHalfWidth, this.neckY);
    let rightBottom = createVector(this.centerX + this.topHalfWidth, this.bottomY);
    let leftBottom = createVector(this.centerX - this.topHalfWidth, this.bottomY);
    let leftNeck = createVector(this.centerX - this.neckHalfWidth, this.neckY);

    noFill();
    stroke(255, 255, 255, 160); // 반투명 흰색 선
    strokeWeight(2);

    beginShape();
    vertex(leftTop.x, leftTop.y);
    vertex(rightTop.x, rightTop.y);
    vertex(rightNeck.x, rightNeck.y);
    vertex(rightBottom.x, rightBottom.y);
    vertex(leftBottom.x, leftBottom.y);
    vertex(leftNeck.x, leftNeck.y);
    endShape(CLOSE);

    // 목 부분에 작은 선을 하나 더 그려서 모래시계 느낌을 살려줍니다
    stroke(255, 255, 255, 80);
    strokeWeight(1);
    line(leftNeck.x, this.neckY, rightNeck.x, this.neckY);
  }
}
