// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
//
// 조작 방법
//   - 마우스 클릭 : 스틱(발사대)의 방향을 정합니다
//   - 스페이스 바 : 정한 방향으로 불꽃을 발사합니다
// =====================================================

// 불꽃 색깔 목록 [빨강, 초록, 파랑]
const FIREWORK_COLORS = [
  [255, 90, 110],   // 빨강
  [255, 170, 70],   // 주황
  [255, 235, 120],  // 노랑
  [120, 255, 160],  // 초록
  [100, 200, 255],  // 하늘
  [210, 140, 255],  // 보라
];

// 스틱(발사대) 위치
const STICK_X = 300;      // 가로 가운데
const STICK_Y = 620;      // 스틱 꼭대기 = 불꽃이 시작하는 곳
const STICK_BOTTOM = 660; // 스틱 아래 끝

let system;             // 파티클 시스템
let aimAngle = -Math.PI / 2; // 발사 각도 (기본: 위쪽. 위쪽은 -90도)
let resetButton;

function setup() {
  // 캔버스(그림판) 만들기: 가로 600, 세로 700
  createCanvas(600, 700);

  // 파티클 시스템 하나 만들기
  system = new ParticleSystem();

  // 리셋 버튼 만들기
  resetButton = createButton('모두 지우기');
  resetButton.mousePressed(resetAll);
  resetButton.style('font-size', '14px');
  resetButton.style('padding', '8px 16px');
  resetButton.style('margin-top', '10px');
  resetButton.style('cursor', 'pointer');
}

function draw() {
  // 배경을 살짝 투명하게 칠합니다.
  // 이렇게 하면 지나간 불꽃의 잔상이 천천히 사라지면서
  // 흔적(궤적)이 남습니다.
  background(15, 16, 28, 30);

  // 로켓과 불꽃을 움직이고 그리기
  system.run();

  // 스틱, 조준선, 안내 문구 그리기
  drawStick();
  drawAim();
  drawMessage();
}

// -----------------------------------------------------
// 마우스로 방향 정하기
// -----------------------------------------------------

function setAim() {
  // 스틱 꼭대기에서 마우스까지의 각도 구하기
  let angle = atan2(mouseY - STICK_Y, mouseX - STICK_X);

  // 위쪽으로만 발사되게 제한하기
  // (아래를 클릭해도 위쪽으로만 조준됩니다)
  aimAngle = constrain(angle, -PI + 0.35, -0.35);
}

// 마우스를 눌렀을 때
function mousePressed() {
  // 캔버스 안을 눌렀을 때만 방향을 바꿉니다.
  // (리셋 버튼을 눌렀을 때는 방향이 바뀌지 않도록)
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    setAim();
  }
}

// 마우스를 누른 채로 끌 때도 방향 바꾸기
function mouseDragged() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    setAim();
  }
}

// -----------------------------------------------------
// 스페이스 바를 누르면 발사
// -----------------------------------------------------

function keyPressed() {
  if (key === ' ') {
    launchFirework();
    return false; // 스페이스 바 때문에 페이지가 스크롤되지 않게
  }
}

function launchFirework() {
  // 색깔 목록에서 아무 색이나 하나 고르기
  let col = random(FIREWORK_COLORS);

  // 스틱 꼭대기에서 aimAngle 방향으로 발사
  system.launch(STICK_X, STICK_Y, aimAngle, col);
}

// 리셋 버튼을 눌렀을 때
function resetAll() {
  system.clear();
  background(15, 16, 28); // 화면에 남은 잔상까지 지우기
}

// -----------------------------------------------------
// 그림 그리기
// -----------------------------------------------------

// 스틱(발사대) 그리기
function drawStick() {
  stroke(210, 210, 220);
  strokeWeight(6);
  line(STICK_X, STICK_Y, STICK_X, STICK_BOTTOM);

  // 스틱 꼭대기에 작은 불빛
  noStroke();
  fill(255, 220, 160);
  circle(STICK_X, STICK_Y, 6);
}

// 조준선(방향을 보여 주는 점선) 그리기
function drawAim() {
  noStroke();
  fill(255, 255, 255, 90);

  // 스틱 꼭대기에서 aimAngle 방향으로 점을 찍습니다.
  for (let d = 25; d <= 110; d += 14) {
    let x = STICK_X + cos(aimAngle) * d;
    let y = STICK_Y + sin(aimAngle) * d;
    circle(x, y, 3);
  }

  // 조준선 끝에 작은 동그라미
  let endX = STICK_X + cos(aimAngle) * 120;
  let endY = STICK_Y + sin(aimAngle) * 120;

  noFill();
  stroke(255, 255, 255, 90);
  strokeWeight(1.5);
  circle(endX, endY, 14);
}

// 안내 문구 쓰기
function drawMessage() {
  noStroke();
  fill(255, 255, 255, 170);
  textAlign(CENTER, CENTER);
  textSize(15);
  text("클릭해서 방향을 정하고, 스페이스 바를 누르면 발사!", width / 2, 30);

  fill(255, 255, 255, 90);
  textSize(13);
  text("지금 살아 있는 불꽃 수: " + system.particles.length, width / 2, 54);
}
