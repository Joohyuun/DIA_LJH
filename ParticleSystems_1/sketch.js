// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
// - setup(): 처음 한 번 실행
// - draw(): 1초에 여러 번 계속 반복 실행
// - keyPressed(): 키보드를 눌렀을 때 실행
// =====================================================

// 모래시계를 담아 둘 변수
let hourglass;

// 리셋 버튼을 담아 둘 변수
let resetButton;

function setup() {
  // 캔버스(그림판) 만들기: 가로 600, 세로 700
  createCanvas(600, 700);

  // 모래시계 시스템 하나 만들기
  hourglass = new ParticleSystem();

  // 리셋 버튼 만들기
  resetButton = createButton('리셋 (처음으로)');
  resetButton.mousePressed(resetHourglass); // 버튼을 누르면 resetHourglass() 실행
  resetButton.style('font-size', '14px');
  resetButton.style('padding', '8px 16px');
  resetButton.style('margin-top', '10px');
  resetButton.style('cursor', 'pointer');
}

function draw() {
  // 배경색 (어두운 남색 계열)
  background(30, 32, 40);

  // 마우스를 누르고 있고, 마우스가 캔버스 안에 있으면
  // 모래를 손으로 만진 것처럼 밀어 냅니다
  if (mouseIsPressed && mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    hourglass.touchSand(mouseX, mouseY);
    drawTouchCursor(mouseX, mouseY); // 마우스 위치에 작은 원 표시
  }

  // 모래를 움직이고, 화면에 그리기
  hourglass.run();

  // 모래시계 유리 외곽선 그리기
  hourglass.drawHourglass();

  // 안내 문구 보여주기
  drawMessage();
}

// 키보드를 눌렀을 때 실행되는 함수
function keyPressed() {
  // 스페이스바를 누르면 시간이 흐르기 시작 / 멈춤
  if (key === ' ') {
    hourglass.toggleFlow();
    return false; // 스페이스바를 눌렀을 때 페이지가 스크롤되지 않게 막기
  }
}

// 리셋 버튼을 눌렀을 때 실행되는 함수
function resetHourglass() {
  hourglass.reset();
}

// 마우스로 모래를 만질 때 보여주는 작은 원
function drawTouchCursor(x, y) {
  noFill();
  stroke(255, 255, 255, 120);
  strokeWeight(2);
  circle(x, y, 50); // touchSand()의 범위와 같은 크기
}

// 화면에 안내 문구를 쓰는 함수
function drawMessage() {
  noStroke();
  fill(255, 255, 255, 190);
  textAlign(CENTER, CENTER);
  textSize(16);

  if (hourglass.isFlowing) {
    text('시간이 흐르는 중... (스페이스바: 멈춤)', width / 2, 36);
  } else {
    text('스페이스바를 누르면 시간이 흐릅니다', width / 2, 36);
  }

  // 작은 설명
  fill(255, 255, 255, 120);
  textSize(13);
  text('마우스로 모래를 클릭/드래그하면 만질 수 있어요', width / 2, 60);
}
