// 가시(Particle) 하나 = 고슴도치 가시 한 개
class Particle {
  constructor(ownerPos, angle, startR, len) {
    this.ownerPos = ownerPos; // 고슴도치 위치를 같이 바라봄(참조)
    this.angle = angle;       // 가시가 뻗는 방향
    this.startR = startR;     // 몸통 반지름 (가시 시작 위치)
    this.len = len;           // 가시 길이
    this.life = 255;          // 투명도(수명)
    this.lifeSpeed = random(6, 12); // 사라지는 속도
  }

  run() {
    this.update();
    this.display();
  }

  applyForce(f) {
    // 가시는 중력 영향을 받지 않아서 비워둠
  }

  update() {
    // 시간이 지나면 조금씩 사라짐
    this.life -= this.lifeSpeed;
  }

  display() {
    // 몸통 가장자리에서 바깥쪽으로 선을 그려서 가시처럼 보이게 함
    let sx = this.ownerPos.x + cos(this.angle) * this.startR;
    let sy = this.ownerPos.y + sin(this.angle) * this.startR;
    let tipX = this.ownerPos.x + cos(this.angle) * (this.startR + this.len);
    let tipY = this.ownerPos.y + sin(this.angle) * (this.startR + this.len);

    stroke(255, 230, 150, this.life);
    strokeWeight(2);
    line(sx, sy, tipX, tipY);

    // 가시 끝에 작은 점
    noStroke();
    fill(255, 245, 200, this.life);
    circle(tipX, tipY, 3);
  }

  isDead() {
    return this.life <= 0;
  }
}
