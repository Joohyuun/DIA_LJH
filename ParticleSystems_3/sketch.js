// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
// - setup(): 처음 한 번 실행
// - draw(): 1초에 여러 번 계속 반복 실행
// - mousePressed(): 마우스를 클릭했을 때 실행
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

  // 모래를 움직이고(또는 멈추고), 화면에 그리기
  hourglass.run();

  // 모래시계 유리 외곽선 그리기
  hourglass.drawHourglass();

  // 안내 문구 보여주기
  drawMessage();
}

// 마우스를 클릭하면 실행되는 함수
function mousePressed() {
  // 캔버스(모래시계 그림) 안을 클릭했을 때만 작동하게 하기
  // (리셋 버튼을 눌렀을 때는 시간이 켜졌다 꺼졌다 하지 않도록)
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    // 시간이 흐르는 상태를 켜기/끄기
    hourglass.toggleFlow();
  }
}

// 리셋 버튼을 눌렀을 때 실행되는 함수
function resetHourglass() {
  hourglass.reset();
}

// 화면에 안내 문구를 쓰는 함수
function drawMessage() {
  noStroke();
  fill(255, 255, 255, 180);
  textAlign(CENTER, CENTER);
  textSize(16);

  if (hourglass.isFlowing) {
    text("시간이 흐르는 중... (클릭하면 멈춤)", width / 2, 40);
  } else {
    text("클릭하면 시간이 흐릅니다", width / 2, 40);
  }

  // 작은 설명
  fill(255, 255, 255, 110);
  textSize(13);
  text("모래 알갱이들이 파티클(입자)로 움직입니다", width / 2, 64);
}
