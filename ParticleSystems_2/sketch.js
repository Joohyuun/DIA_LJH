// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
//
// 조작 방법
//   - 마우스 클릭  : 발사 방향을 정합니다
//   - 스페이스 바  : 불꽃을 발사합니다
//   - 아래 슬라이더: 발사 위치와 발사 세기를 바꿉니다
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

// ----- 발사대(스틱) -----
let launchX = 300;        // 발사 위치 (가로). 아래 슬라이더로 바꿀 수 있음
const LAUNCH_Y = 620;     // 발사 높이 (세로). 항상 같음
const STICK_LENGTH = 40;  // 스틱 길이

// ----- 발사 세기 -----
let launchPower = 8;      // 로켓이 처음 날아가는 속도

// ----- 조준 각도 -----
let aimAngle = -Math.PI / 2; // 기본: 위쪽. 위쪽은 -90도

// ----- 프로그램에서 쓰는 것들 -----
let system;                      // 파티클 시스템
let positionSlider, powerSlider; // 슬라이더 2개
let positionLabel, powerLabel;   // 슬라이더 옆 숫자
let resetButton;                 // 리셋 버튼

function setup() {
  // 캔버스(그림판) 만들기: 가로 600, 세로 700
  createCanvas(600, 700);

  // 파티클 시스템 하나 만들기
  system = new ParticleSystem();

  // ----- 조절 패널 만들기 -----
  // 슬라이더와 버튼을 담을 상자
  let panel = createDiv();
  panel.style('display', 'flex');
  panel.style('flex-direction', 'column');
  panel.style('align-items', 'flex-start');
  panel.style('gap', '10px');
  panel.style('margin-top', '12px');
  panel.style('padding', '12px 16px');
  panel.style('background', 'rgba(255, 255, 255, 0.06)');
  panel.style('border-radius', '8px');
  panel.style('font-family', 'sans-serif');
  panel.style('font-size', '14px');
  panel.style('color', '#e6e6ee');

  // ---- 1) 발사 위치 줄 ----
  let positionRow = createDiv();
  positionRow.parent(panel);
  positionRow.style('display', 'flex');
  positionRow.style('align-items', 'center');
  positionRow.style('gap', '10px');

  createSpan('발사 위치').parent(positionRow);

  positionSlider = createSlider(60, width - 60, launchX, 1);
  positionSlider.parent(positionRow);
  positionSlider.style('width', '180px');
  positionSlider.input(changeLaunchPosition); // 움직이면 함수 실행

  positionLabel = createSpan('x = ' + launchX).parent(positionRow);

  // ---- 2) 발사 세기 줄 ----
  let powerRow = createDiv();
  powerRow.parent(panel);
  powerRow.style('display', 'flex');
  powerRow.style('align-items', 'center');
  powerRow.style('gap', '10px');

  createSpan('발사 세기').parent(powerRow);

  powerSlider = createSlider(5, 12, launchPower, 1);
  powerSlider.parent(powerRow);
  powerSlider.style('width', '180px');
  powerSlider.input(changeLaunchPower); // 움직이면 함수 실행

  powerLabel = createSpan(launchPower).parent(powerRow);

  // ---- 3) 리셋 버튼 ----
  resetButton = createButton('모두 지우기');
  resetButton.parent(panel);
  resetButton.mousePressed(resetAll);
  resetButton.style('font-size', '14px');
  resetButton.style('padding', '8px 16px');
  resetButton.style('cursor', 'pointer');
}

function draw() {
  // 배경을 살짝 투명하게 칠합니다.
  // 이렇게 하면 지나간 불꽃의 잔상이 천천히 사라지면서
  // 흔적(궤적)이 남습니다.
  background(15, 16, 28, 30);

  // 로켓과 불꽃을 움직이고 그리기
  system.run();

  // 발사대, 조준선, 안내 문구 그리기
  drawLaunchPoint();
  drawAim();
  drawMessage();
}

// -----------------------------------------------------
// 슬라이더를 움직였을 때
// -----------------------------------------------------

function changeLaunchPosition() {
  launchX = positionSlider.value();
  positionLabel.html('x = ' + launchX);
}

function changeLaunchPower() {
  launchPower = powerSlider.value();
  powerLabel.html(launchPower);
}

// -----------------------------------------------------
// 마우스로 방향 정하기
// -----------------------------------------------------

function setAim() {
  // 발사 지점에서 마우스까지의 각도 구하기
  let angle = atan2(mouseY - LAUNCH_Y, mouseX - launchX);

  // 위쪽으로만 발사되게 제한하기
  // (아래를 클릭해도 위쪽으로만 조준됩니다)
  aimAngle = constrain(angle, -PI + 0.35, -0.35);
}

// 마우스를 눌렀을 때
function mousePressed() {
  // 캔버스 안을 눌렀을 때만 방향을 바꿉니다.
  // (아래 슬라이더나 버튼을 눌렀을 때는 방향이 바뀌지 않도록)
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

  // 발사 지점에서 aimAngle 방향으로, launchPower 세기로 발사
  system.launch(launchX, LAUNCH_Y, aimAngle, launchPower, col);
}

// 리셋 버튼을 눌렀을 때
function resetAll() {
  system.clear();
  background(15, 16, 28); // 화면에 남은 잔상까지 지우기
}

// -----------------------------------------------------
// 그림 그리기
// -----------------------------------------------------

// 스틱(발사대)과 발사 위치 표시 그리기
function drawLaunchPoint() {
  // 스틱
  stroke(210, 210, 220);
  strokeWeight(6);
  line(launchX, LAUNCH_Y, launchX, LAUNCH_Y + STICK_LENGTH);

  // 스틱 꼭대기의 작은 불빛 = 실제 발사 지점
  noStroke();
  fill(255, 220, 160);
  circle(launchX, LAUNCH_Y, 6);

  // 스틱 아래에 발사 위치 숫자 쓰기
  fill(255, 255, 255, 130);
  textAlign(CENTER, CENTER);
  textSize(12);

  // 글자가 화면 밖으로 나가지 않게 x 위치만 살짝 조정
  let labelX = constrain(launchX, 95, width - 95);
  text("발사 위치 (" + launchX + ", " + LAUNCH_Y + ")", labelX, LAUNCH_Y + STICK_LENGTH + 22);
}

// 조준선(방향을 보여 주는 점선) 그리기
function drawAim() {
  // 세기가 클수록 조준선을 길게 보여 줍니다.
  let aimLength = launchPower * 15;

  noStroke();
  fill(255, 255, 255, 90);

  // 발사 지점에서 aimAngle 방향으로 점을 찍습니다.
  for (let d = 25; d <= aimLength; d += 14) {
    let x = launchX + cos(aimAngle) * d;
    let y = LAUNCH_Y + sin(aimAngle) * d;
    circle(x, y, 3);
  }

  // 조준선 끝에 작은 동그라미
  let endX = launchX + cos(aimAngle) * aimLength;
  let endY = LAUNCH_Y + sin(aimAngle) * aimLength;

  noFill();
  stroke(255, 255, 255, 90);
  strokeWeight(1.5);
  circle(endX, endY, 14);
}

// 안내 문구 쓰기
function drawMessage() {
  noStroke();

  // 오른쪽 위: 살아 있는 불꽃 수
  fill(255, 255, 255, 90);
  textAlign(RIGHT, CENTER);
  textSize(12);
  text("불꽃 수: " + system.particles.length, width - 18, 26);

  // 가운데 위: 안내
  fill(255, 255, 255, 170);
  textAlign(CENTER, CENTER);
  textSize(15);
  text("클릭으로 방향 조준 · 스페이스로 발사", width / 2, 30);

  fill(255, 255, 255, 100);
  textSize(13);
  text("아래 슬라이더로 발사 위치와 세기를 조절하세요", width / 2, 54);
}
