// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
// - setup(): 처음 한 번 실행
// - draw(): 1초에 여러 번 계속 반복 실행
// - mousePressed(): 마우스를 클릭했을 때 실행
// =====================================================

// 파티클 시스템을 담아 둘 변수
let system;

// 리셋 버튼을 담아 둘 변수
let clearButton;

function setup() {
  // 캔버스(그림판) 만들기
  createCanvas(600, 600);

  // 화면 아래 가운데에서 파티클이 뿜어져 나오게 만들기
  system = new ParticleSystem(width / 2, height - 60);

  // 리셋 버튼 만들기
  clearButton = createButton('리셋 (모두 지우기)');
  clearButton.mousePressed(resetParticles);
  clearButton.style('font-size', '14px');
  clearButton.style('padding', '8px 16px');
  clearButton.style('margin-top', '10px');
  clearButton.style('cursor', 'pointer');
}

function draw() {
  // 배경을 살짝 투명하게 칠하면 입자의 잔상(궤적)이 남습니다.
  // 완전히 지우고 싶으면 아래 줄 대신 background(30, 32, 40); 을 쓰세요.
  background(30, 32, 40, 40);

  // 파티클 만들기 → 움직이기 → 그리기 → 지우기
  system.run();

  // 안내 문구 보여주기
  drawMessage();
}

// 마우스를 클릭하면 파티클을 한 번에 터뜨립니다
function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    system.burst(40);
  }
}

// 리셋 버튼을 눌렀을 때 실행되는 함수
function resetParticles() {
  system.clear();
}

// 화면에 안내 문구를 쓰는 함수
function drawMessage() {
  noStroke();
  fill(255, 255, 255, 170);
  textAlign(CENTER, CENTER);
  textSize(15);
  text("클릭하면 파티클이 한 번에 터집니다", width / 2, 30);

  fill(255, 255, 255, 100);
  textSize(13);
  text("지금 살아 있는 파티클 수: " + system.particles.length, width / 2, 54);
}
