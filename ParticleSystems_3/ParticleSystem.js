// =====================================================
// ParticleSystem.js
// 먹이 알갱이 "여러 개"를 모아서 관리하는 파일입니다.
// - 클릭한 자리에 먹이를 사방으로 뿌리고
// - 먹이를 움직이고 그리고
// - 물고기가 닿은 먹이는 지우고 점수를 올립니다.
// =====================================================

class ParticleSystem {
  constructor() {
    // 먹이들을 담아 둘 배열(목록)
    this.particles = [];

    // 지금까지 물고기가 먹은 먹이 개수
    this.eatenCount = 0;
  }

  // (x, y) 자리에 먹이를 사방으로 뿌리는 함수
  spawn(x, y) {
    // 한 번 클릭할 때 만들 먹이 개수
    let count = 35;

    for (let i = 0; i < count; i++) {
      // 0 ~ 360도 중 아무 방향이나 하나 고르기
      let angle = random(TWO_PI);

      // 퍼져 나가는 빠르기 (1 ~ 5 사이)
      let speed = random(1, 5);

      // 먹이 1개를 만들어서 목록에 넣기
      this.particles.push(new Particle(x, y, angle, speed));
    }
  }

  // 먹이 전체를 한 번 실행하는 함수 (매 프레임 호출됨)
  // fish: 물고기 (먹이를 먹었는지 확인할 때 사용)
  run(fish) {
    // 뒤에서부터 하나씩 확인합니다.
    // (앞에서부터 지우면 목록 순서가 꼬이기 때문입니다)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];

      p.update(); // 먹이 움직이기
      p.show();   // 먹이 그리기

      // 1) 물고기가 닿았으면 먹기
      if (this.isEaten(p, fish)) {
        this.particles.splice(i, 1); // 목록에서 지우기
        this.eatenCount++;           // 점수 1 올리기
        continue;                    // 지운 먹이는 더 확인하지 않기
      }

      // 2) 화면 밖으로 멀리 나간 먹이는 지우기
      if (this.isOutside(p)) {
        this.particles.splice(i, 1);
      }
    }
  }

  // 먹이 p를 물고기가 먹었는지 확인하는 함수
  isEaten(p, fish) {
    // 먹이와 물고기 가운데 사이의 거리
    let d = dist(p.position.x, p.position.y, fish.x, fish.y);

    // 물고기 몸통 크기 안에 먹이가 들어오면 먹은 것!
    return d < fish.size + p.radius;
  }

  // 먹이가 화면 밖으로 멀리 나갔는지 확인하는 함수
  isOutside(p) {
    return (
      p.position.x < -20 ||
      p.position.x > width + 20 ||
      p.position.y < -20 ||
      p.position.y > height + 20
    );
  }
}
