// =====================================================
// ParticleSystem.js
// 파티클 "여러 개"를 모아서 관리하는 파일입니다.
//
// 파티클 시스템이 하는 일은 세 가지뿐입니다.
//   1) 새 파티클 만들기 (emit)
//   2) 모든 파티클 움직이기 (update)
//   3) 수명이 다한 파티클 지우기 (remove)
// =====================================================

class ParticleSystem {
  constructor(x, y) {
    // 파티클이 태어나는 위치 (분출구)
    this.origin = createVector(x, y);

    // 파티클들을 담아 둘 배열(목록)
    this.particles = [];

    // 중력: 아래 방향으로 당기는 힘
    this.gravity = createVector(0, 0.08);

    // 한 프레임에 몇 개씩 만들지
    this.emitPerFrame = 3;
  }

  // 파티클 하나를 분출구 위치에 만드는 함수
  addParticle() {
    this.particles.push(new Particle(this.origin.x, this.origin.y));
  }

  // 한 번에 여러 개를 터뜨리는 함수 (마우스 클릭용)
  burst(count) {
    for (let i = 0; i < count; i++) {
      this.addParticle();
    }
  }

  // 파티클 시스템 전체를 한 프레임 실행하는 함수
  run() {
    // 1) 새 파티클 만들기
    for (let i = 0; i < this.emitPerFrame; i++) {
      this.addParticle();
    }

    // 2) 거꾸로 순회하기 (지우면서 돌기 위해서)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];

      p.applyForce(this.gravity); // 중력 주기
      p.update();                 // 움직이기 + 수명 줄이기
      p.show();                   // 그리기

      // 3) 수명이 다한 파티클은 목록에서 지우기
      if (p.isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }

  // 모든 파티클을 지우는 함수 (리셋 버튼용)
  clear() {
    this.particles = [];
  }
}
