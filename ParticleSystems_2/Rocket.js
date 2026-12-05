// =====================================================
// Rocket.js
// 하늘로 올라가는 "로켓(불꽃 덩어리) 1개"를 설명하는 파일입니다.
//
// 로켓은 위로 날아가다가, 더 이상 올라가지 못하는 순간
// (정상에 닿는 순간) 터집니다.
// =====================================================

class Rocket {
  // x, y : 발사 위치
  // angle: 발사 각도 (라디안)
  // col  : 터질 때의 불꽃 색깔
  constructor(x, y, angle, col) {
    this.position = createVector(x, y);

    // 속도 = 각도 방향으로 8만큼
    // (숫자가 크면 더 멀리 날아가서 화면 밖에서 터질 수 있습니다)
    this.velocity = createVector(cos(angle) * 8, sin(angle) * 8);

    this.acceleration = createVector(0, 0);
    this.col = col;

    // 몇 프레임 살았는지 세는 안전장치
    this.age = 0;
  }

  // 힘을 받는 함수 (중력)
  applyForce(force) {
    this.acceleration.add(force);
  }

  // 한 프레임마다 움직이는 함수
  update() {
    this.velocity.add(this.acceleration);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
    this.age++;
  }

  // 이제 터져야 할까?
  shouldExplode() {
    // velocity.y가 0 이상이면 올라가다 멈추고
    // 내려오기 시작한 순간입니다. (정상)
    // age > 180 은 혹시나 터지지 않고 계속 가는 것을 막는 안전장치
    return this.velocity.y >= 0 || this.age > 180;
  }

  // 화면에 로켓 그리기
  show() {
    noStroke();

    // 아주 밝은 점
    fill(255, 245, 210);
    circle(this.position.x, this.position.y, 8);

    // 주변에 살짝 번지는 빛
    fill(255, 200, 120, 120);
    circle(this.position.x, this.position.y, 16);
  }
}
