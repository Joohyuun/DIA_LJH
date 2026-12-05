// =====================================================
// ParticleSystem.js
// 파티클 "여러 개"를 모아서 관리하는 파일입니다.
// - 파티클을 만들고
// - 중력을 주고
// - 서로 부딪히게 하고
// - 화면 아래로 나가면 위에서 다시 나타나게 합니다.
// =====================================================

class ParticleSystem {
  constructor() {
    // 파티클들을 담아 둘 배열(목록)
    this.particles = [];

    // 중력: 아래 방향으로 당기는 힘
    // 숫자가 작을수록 천천히 떨어집니다
    this.gravity = createVector(0, 0.05);

    // 파티클 개수 (숫자를 바꾸면 파티클 양이 달라집니다)
    this.particleCount = 350;

    // 처음에는 화면 전체에 파티클을 흩뿌려 둡니다
    this.fillScreen(this.particleCount);
  }

  // 화면 전체에 파티클을 count개 만드는 함수
  fillScreen(count) {
    for (let i = 0; i < count; i++) {
      let x = random(width);
      let y = random(height);
      this.particles.push(new Particle(x, y));
    }
  }

  // 화면 아래로 빠져나간 파티클을 위쪽에서 다시 시작하는 함수
  respawn(p) {
    p.position.x = random(width);
    p.position.y = random(-60, -10);
    p.velocity.set(random(-0.5, 0.5), random(0, 0.5));
    p.acceleration.set(0, 0);
  }

  // 파티클 전체를 한 번 실행하는 함수 (매 프레임 호출됨)
  run() {
    for (let p of this.particles) {
      p.applyForce(this.gravity); // 중력 주기
      p.update();                 // 위치 움직이기

      // 화면 아래로 완전히 나가면 위에서 다시 나타나기
      if (p.position.y - p.radius > height) {
        this.respawn(p);
      }

      // 좌우로 나가면 반대편에서 들어오기
      if (p.position.x < -p.radius) {
        p.position.x = width + p.radius;
      } else if (p.position.x > width + p.radius) {
        p.position.x = -p.radius;
      }
    }

    // 서로 겹치면 살짝 밀어내기
    this.separateParticles();

    // 파티클을 화면에 그리기
    for (let p of this.particles) {
      p.show();
    }
  }

  // 파티클끼리 너무 가까우면 서로 밀어내는 함수
  separateParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        let a = this.particles[i];
        let b = this.particles[j];

        let dx = b.position.x - a.position.x;
        let dy = b.position.y - a.position.y;
        let distance = sqrt(dx * dx + dy * dy);
        let minDistance = a.radius + b.radius;

        // 두 파티클이 겹쳤을 때만 밀어냅니다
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
}
