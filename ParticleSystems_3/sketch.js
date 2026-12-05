// =====================================================
// sketch.js
// 프로그램의 시작점입니다.
//
// 게임 방법
//   - 마우스 클릭 : 그 자리에 물고기 밥을 뿌립니다
//   - 방향키      : 물고기를 움직입니다
//   - 물고기가 밥에 닿으면 밥을 먹고 점수가 올라갑니다
// =====================================================

// 물고기 1마리
let fish;

// 먹이(파티클)들을 관리하는 시스템
let food;

function setup() {
  // 캔버스(그림판) 만들기: 가로 600, 세로 700
  createCanvas(600, 700);

  // 물고기와 먹이 시스템 만들기
  fish = new Fish();
  food = new ParticleSystem();
}

function draw() {
  // 바닷물 느낌의 파란 배경
  background(20, 50, 90);

  // 1) 물고기 움직이기 + 그리기
  fish.update();
  fish.show();

  // 2) 먹이 움직이기 + 그리기 + 먹히면 지우기
  food.run(fish);

  // 3) 점수와 안내 문구 보여주기
  drawMessage();
}

// 마우스를 클릭하면 실행되는 함수
function mousePressed() {
  // 캔버스 안을 클릭했을 때만 먹이를 뿌립니다
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    food.spawn(mouseX, mouseY);
  }
}

// 방향키를 눌렀을 때 페이지가 스크롤되지 않게 하기
function keyPressed() {
  if (
    keyCode === LEFT_ARROW ||
    keyCode === RIGHT_ARROW ||
    keyCode === UP_ARROW ||
    keyCode === DOWN_ARROW
  ) {
    return false; // 브라우저의 기본 동작(스크롤)을 막습니다
  }
}

// 화면에 점수와 설명을 쓰는 함수
function drawMessage() {
  noStroke();

  // 왼쪽 위: 먹은 먹이 수
  fill(255, 255, 255, 220);
  textAlign(LEFT, TOP);
  textSize(20);
  text("먹은 먹이: " + food.eatenCount, 16, 16);

  // 그 아래: 조작 방법
  fill(255, 255, 255, 150);
  textSize(14);
  text("클릭: 먹이 뿌리기", 16, 46);
  text("방향키: 물고기 움직이기", 16, 66);
}
