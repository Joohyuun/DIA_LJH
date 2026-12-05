// =====================================================
// Particle.js
// 파티클(입자) "1개"를 설명하는 파일입니다.
//
// 파티클 시스템의 기본은 딱 세 가지입니다.
//   1) 위치(position)      : 지금 어디에 있는가
//   2) 속도(velocity)      : 어느 방향으로 얼마나 빠르게 가는가
//   3) 가속도(acceleration): 힘을 받으면 속도가 얼마나 바뀌는가
// 여기에 "수명(life)"을 더하면 태어나고 사라지는 입자가 됩니다.
// =====================================================

class Particle {
  constructor(x, y) {
    // 1) 위치: 태어날 때 받은 자리에서 시작
    this.position = createVector(x, y);

    // 2) 속도: 위쪽으로 살짝 퍼지면서 태어나게 합니다.
    //    (화면에서는 위로 갈수록 y가 작아지므로 음수)
    this.velocity = createVector(random(-1.5, 1.5), random(-3, -1));

    // 3) 가속도: 아직 힘을 받지 않았으므로 0
    this.acceleration = createVector(0, 0);

    // 크기 (반지름)
    this.radius = random(4, 9);

    // 수명: 255에서 시작해서 매 프레임 줄어듭니다.
    // 0이 되면 사라지고, 그 값이 그대로 투명도가 됩니다.
    this.life = 255;
    this.lifeSpeed = random(1.5, 3); // 입자마다 조금씩 다르게 줄어듦

    // 색: 입자마다 조금씩 다른 밝은 색
    this.r = random(150, 255);
    this.g = random(180, 255);
    this.b = random(220, 255);
  }

  // 힘을 받는 함수 (예: 중력)
  // 받은 힘은 일단 가속도에 더해 둡니다.
  applyForce(force) {
    this.acceleration.add(force);
  }

  // 한 프레임마다 상태를 바꾸는 함수
  update() {
    // 1) 가속도를 속도에 더하기 (힘 → 속도 변화)
    this.velocity.add(this.acceleration);

    // 2) 속도를 위치에 더하기 (속도 → 실제 이동)
    this.position.add(this.velocity);

    // 3) 이번 프레임에 받은 힘은 다 썼으니 가속도 비우기
    this.acceleration.mult(0);

    // 4) 수명 줄이기
    this.life -= this.lifeSpeed;
  }

  // 수명이 다했는지 알려주는 함수
  isDead() {
    return this.life <= 0;
  }

  // 화면에 입자 하나를 그리는 함수
  show() {
    noStroke();
    fill(this.r, this.g, this.b, this.life); // 수명 = 투명도
    circle(this.position.x, this.position.y, this.radius * 2);
  }
}
