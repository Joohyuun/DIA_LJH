// ParticleSystem = 고슴도치의 가시들을 관리하는 역할
class ParticleSystem {
  constructor(position) {
    this.origin = position; // 고슴도치 위치(참조)
    this.particles = [];
  }

  // 가시 파티클을 여러 개 만들어서 뾰족한 느낌을 만듦
  addParticle(startR, spineLen) {
    let count = 4; // 한 번에 추가할 가시 개수
    for (let i = 0; i < count; i++) {
      let angle = random(TWO_PI);                 // 랜덤 방향
      let len = random(spineLen * 0.5, spineLen); // 길이도 조금씩 다르게
      this.particles.push(new Particle(this.origin, angle, startR, len));
    }
  }

  add(aForce) {
    for (let p of this.particles) {
      p.applyForce(aForce);
    }
  }

  run() {
    // 뒤에서부터 지우면 배열에서 안전하게 제거 가능
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.run();
      if (p.isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }
}
