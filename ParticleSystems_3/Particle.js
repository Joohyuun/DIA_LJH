// =====================================================
// Particle.js
// 먹이(파티클) "1개"를 설명하는 파일입니다.
// - 어디에 있는지 (위치)
// - 어느 방향으로 얼마나 빠르게 움직이는지 (속도)
// =====================================================

class Particle {
  constructor(x, y, angle, speed) {
    // 위치: 먹이가 태어난 곳 (마우스를 클릭한 자리)
    this.position = createVector(x, y);

    // 속도: angle 방향으로 speed 만큼 퍼져 나갑니다
    this.velocity = createVector(cos(angle) * speed, sin(angle) * speed);

    // 먹이 알갱이 크기 (반지름)
    this.radius = random(3, 5);

    // 먹이 색 (주황색 ~ 노란색 사이에서 랜덤)
    this.color = color(
      random(220, 255), // 빨강
      random(150, 210), // 초록
      random(50, 110)   // 파랑
    );
  }

  // 한 프레임(한 순간)마다 먹이를 움직이는 함수
  update() {
    // 1) 속도만큼 위치를 움직이기
    this.position.add(this.velocity);

    // 2) 물속에서 천천히 멈추는 것처럼 보이게 하기
    //    (0.94를 곱하면 속도가 조금씩 줄어듭니다)
    this.velocity.mult(0.94);
  }

  // 화면에 먹이를 그리는 함수
  show() {
    noStroke();        // 테두리 없음
    fill(this.color);  // 먹이 색으로 채우기
    circle(this.position.x, this.position.y, this.radius * 2);
  }
}
