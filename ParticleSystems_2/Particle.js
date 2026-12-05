// =====================================================
// Particle.js
// 불꽃 "1개"를 설명하는 파일입니다.
//
// 파티클은 딱 네 가지만 기억하면 됩니다.
//   1) 위치(position)      : 지금 어디에 있는가
//   2) 속도(velocity)      : 어느 방향으로 얼마나 빠르게 가는가
//   3) 가속도(acceleration): 힘을 받으면 속도가 얼마나 바뀌는가
//   4) 수명(life)          : 얼마나 오래 살아 있는가
// =====================================================

class Particle {
  // x, y  : 태어날 위치
  // vx, vy: 태어날 때의 속도
  // col   : 색깔 [빨강, 초록, 파랑]
  // size  : 크기 (반지름)
  constructor(x, y, vx, vy, col, size) {
    // 1) 위치: 태어날 때 받은 자리에서 시작
    this.position = createVector(x, y);

    // 2) 속도: 받은 방향으로 움직이기 시작
    this.velocity = createVector(vx, vy);

    // 3) 가속도: 아직 힘을 받지 않았으므로 0
    this.acceleration = createVector(0, 0);

    // 색깔과 크기 저장
    this.col = col;
    this.size = size;

    // 4) 수명: 255에서 시작해서 점점 줄어듭니다.
    //    이 숫자를 그대로 투명도로 쓰기 때문에
    //    자연스럽게 흐려지다가 사라집니다.
    this.life = 255;
    this.lifeSpeed = random(1.2, 2.5); // 1프레임마다 줄어드는 양
  }

  // 힘을 받는 함수 (예: 중력)
  applyForce(force) {
    this.acceleration.add(force);
  }

  // 한 프레임마다 움직이고, 수명을 줄이는 함수
  update() {
    this.velocity.add(this.acceleration); // 힘 → 속도 변화
    this.position.add(this.velocity);     // 속도 → 실제 이동

    this.velocity.mult(0.96);  // 공기 저항: 조금씩 느려짐
    this.acceleration.mult(0); // 받은 힘은 다 썼으니 비우기

    this.life -= this.lifeSpeed; // 수명 줄이기
  }

  // 수명이 다했는지 알려주는 함수
  isDead() {
    return this.life <= 0;
  }

  // 화면에 불꽃 하나를 그리는 함수
  show() {
    noStroke();
    fill(this.col[0], this.col[1], this.col[2], this.life); // 수명 = 투명도
    circle(this.position.x, this.position.y, this.size * 2);
  }
}
