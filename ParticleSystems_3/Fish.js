// =====================================================
// Fish.js
// 물고기 1마리를 만들고 움직이는 파일입니다.
// 방향키(← → ↑ ↓)를 누르면 그 방향으로 움직입니다.
// =====================================================

class Fish {
  constructor() {
    // 물고기가 시작할 위치 (화면 가운데)
    this.x = width / 2;
    this.y = height / 2;

    // 한 번에 움직이는 거리
    this.speed = 5;

    // 물고기 몸통 크기 (먹이를 먹는 범위를 정할 때도 씁니다)
    this.size = 26;

    // 바라보는 방향: 1이면 오른쪽, -1이면 왼쪽
    this.facing = 1;
  }

  // 매 프레임마다 물고기를 움직이는 함수
  update() {
    // 왼쪽 화살표를 누르고 있으면 왼쪽으로
    if (keyIsDown(LEFT_ARROW)) {
      this.x = this.x - this.speed;
      this.facing = -1;
    }

    // 오른쪽 화살표
    if (keyIsDown(RIGHT_ARROW)) {
      this.x = this.x + this.speed;
      this.facing = 1;
    }

    // 위쪽 화살표
    if (keyIsDown(UP_ARROW)) {
      this.y = this.y - this.speed;
    }

    // 아래쪽 화살표
    if (keyIsDown(DOWN_ARROW)) {
      this.y = this.y + this.speed;
    }

    // 화면 밖으로 나가지 않게 막기
    this.x = constrain(this.x, this.size, width - this.size);
    this.y = constrain(this.y, this.size, height - this.size);
  }

  // 물고기를 화면에 그리는 함수
  show() {
    // push(): 지금부터 하는 변화는 여기 안에서만 적용됩니다
    push();

    // 그림 기준점을 물고기 위치로 옮기기
    translate(this.x, this.y);

    // 왼쪽을 보면 그림을 좌우로 뒤집기
    scale(this.facing, 1);

    // 꼬리 (주황색 삼각형)
    fill(255, 140, 70);
    triangle(-this.size, 0, -this.size - 18, -14, -this.size - 18, 14);

    // 위쪽 지느러미
    fill(255, 150, 80);
    triangle(-6, -this.size * 0.5, 10, -this.size * 0.5, 2, -this.size - 8);

    // 몸통 (타원)
    fill(255, 180, 90);
    ellipse(0, 0, this.size * 2, this.size * 1.3);

    // 눈 (까만 점)
    fill(30);
    circle(this.size * 0.5, -6, 6);

    // 입 (작은 주황색 점)
    fill(255, 110, 80);
    circle(this.size * 0.85, 4, 5);

    // pop(): push() 하기 전 상태로 되돌리기
    pop();
  }
}
