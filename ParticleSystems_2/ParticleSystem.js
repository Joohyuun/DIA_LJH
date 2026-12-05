// =====================================================
// ParticleSystem.js
// 로켓과 불꽃들을 "여러 개" 모아서 관리하는 파일입니다.
//
// 매 프레임 하는 일은 세 가지입니다.
//   1) 로켓을 움직이고, 로켓 자리에 흔적(작은 불꽃)을 남기기
//   2) 로켓이 정상에 오면 터뜨려서 불꽃 수십 개 만들기
//   3) 모든 불꽃을 움직이고, 수명이 다한 것은 지우기
// =====================================================

class ParticleSystem {
  constructor() {
    this.rockets = [];   // 올라가는 중인 로켓들
    this.particles = []; // 흔적 + 터진 불꽃들

    // 중력: 로켓과 불꽃 모두를 아래로 당깁니다.
    this.gravity = createVector(0, 0.12);
  }

  // 로켓 발사하기
  // speed: 발사 세기 (처음 속도)
  launch(x, y, angle, speed, col) {
    this.rockets.push(new Rocket(x, y, angle, speed, col));
  }

  // 한 프레임 전체를 실행하는 함수 (draw에서 매번 호출)
  run() {
    this.updateRockets();
    this.updateParticles();
  }

  // 로켓들 움직이기
  updateRockets() {
    // 지우면서 돌기 위해 거꾸로 순회합니다.
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      let rocket = this.rockets[i];

      rocket.applyForce(this.gravity);
      rocket.update();
      rocket.show();

      // 로켓이 지나간 자리에 작은 흔적 불꽃을 남깁니다.
      // 이 흔적들이 서서히 흐려지면서 꼬리처럼 보입니다.
      this.particles.push(new Particle(
        rocket.position.x + random(-2, 2),
        rocket.position.y + random(-2, 2),
        random(-0.4, 0.4), // 좌우로 아주 조금
        random(0.2, 1.0),  // 아래로 살짝
        [255, 200, 120],   // 따뜻한 주황색
        random(1.5, 3)
      ));

      // 정상에 오면 터뜨리기
      if (rocket.shouldExplode()) {
        this.explode(rocket.position.x, rocket.position.y, rocket.col);
        this.rockets.splice(i, 1); // 터진 로켓은 목록에서 지우기
      }
    }
  }

  // 터질 때: 같은 색 불꽃 수십 개를 사방으로 뿌립니다.
  explode(x, y, col) {
    for (let i = 0; i < 100; i++) {
      let angle = random(TWO_PI); // 0 ~ 360도 중 아무 방향
      let speed = random(1, 7);   // 퍼지는 빠르기

      this.particles.push(new Particle(
        x, y,
        cos(angle) * speed,
        sin(angle) * speed,
        col,
        random(1.5, 3.5)
      ));
    }
  }

  // 불꽃들 움직이기
  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];

      p.applyForce(this.gravity);
      p.update();
      p.show();

      // 수명이 다한 불꽃은 목록에서 지우기
      if (p.isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }

  // 모든 로켓과 불꽃을 지우기 (리셋 버튼용)
  clear() {
    this.rockets = [];
    this.particles = [];
  }
}
