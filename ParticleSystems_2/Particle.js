// =====================================================
// Particle.js
// 모래 알갱이 "1개"를 describing(설명)하는 파일입니다.
// =====================================================

class Particle {
  constructor(x, y) {
    // 위치: 지금 어디에 있는지
    this.position = createVector(x, y);

    // 속도: 어느 방향으로 얼마나 빠르게 움직이는지
    this.velocity = createVector(0, 0);

    // 가속도: 힘을 받으면 속도가 얼마나 바뀌는지
    this.acceleration = createVector(0, 0);

    // 모래 알갱이 크기 (반지름)
    this.radius = random(2, 2.8);

    // 모래 색 (조금씩 다르게 해서 자연스럽게 보이게 함)
    this.color = color(
      random(210, 235),  // 빨강(R)
      random(175, 200),  // 초록(G)
      random(120, 150),  // 파랑(B)
      230                // 투명도
    );
  }

  // 힘을 받는 함수 (예: 중력)
  // 받은 힘을 가속도에 더해 둡니다.
  applyForce(force) {
    this.acceleration.add(force);
  }

  // 한 프레임(한 순간)마다 위치를 업데이트하는 함수
  update() {
    // 1) 가속도를 속도에 더하기
    this.velocity.add(this.acceleration);

    // 2) 속도가 너무 빨라지지 않게 제한하기 (숫자가 작을수록 느림)
    this.velocity.limit(2.5);

    // 3) 속도를 위치에 더해서 실제로 움직이기
    this.position.add(this.velocity);

    // 4) 공기 저항: 조금씩 느려지게 만들기
    this.velocity.mult(0.98);

    // 5) 이번 프레임에서 받은 힘은 다 썼으니 가속도 초기화
    this.acceleration.mult(0);
  }

  // 화면에 모래 알갱이를 그리는 함수
  show() {
    noStroke();          // 테두리 없음
    fill(this.color);    // 모래 색으로 채우기
    circle(this.position.x, this.position.y, this.radius * 2);
  }
}
