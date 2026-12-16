const game_over = -1;
const playing = 0;
const game_clear = 1;

let state = playing;
let block_area = {};
let blocks = [];
let block = {};
let bar = {};
let ball = {};

function hit(rect, ball) {
   if (rect.left < ball.x + ball.vx + ball.r &&
       ball.x + ball.vx - ball.r < rect.right &&             
       rect.top < ball.y + ball.vy + ball.r &&
       ball.y + ball.vy - ball.r < rect.bottom) {
          return true;
   }
   return false;
}

function reflect(rect, ball) {
   if (rect.left < ball.x + ball.vx + ball.r &&
       ball.x + ball.vx - ball.r < rect.right &&             
       rect.top < ball.y + ball.vy + ball.r &&
       ball.y + ball.vy - ball.r < rect.bottom) {
          if (ball.x + ball.r <= rect.left ||
              rect.right <= ball.x - ball.r) {
              ball.vx *= -1;
              return true;
          }
          if (ball.y + ball.r <= rect.top ||
              rect.bottom <= ball.y - ball.r) {
              ball.vy *= -1;
              return true;                    
          }
   }
   return false;
}

function game_loop() {

   if (ball.x + ball.vx - ball.r < 0 ||
       canvas.width < ball.x + ball.vx + ball.r) {
       ball.vx *= -1;
   }

   if (ball.y + ball.vy - ball.r < 0) {
       ball.vy *= -1;
   }

   //reflect(block_area, ball);
   reflect(bar, ball);

   if (hit(block_area, ball)) {
      let count = 0;
      for (let y = 0; y < 10; y++) {
         for (let x = 0; x < 10; x++) {
            let block = blocks[y * 10 + x];
            if (!block.enable) continue;
            if (reflect(block, ball)) {
               block.enable = false;
            } else {
               count++;               
            }
         }
      }
      if (count == 0) state = game_clear;
   }

   ball.x += ball.vx;
   ball.y += ball.vy;

   if (canvas.height < ball.y) {
      state = game_over;
   }
   
   onDraw();
   
   requestAnimationFrame(game_loop);
}

function onDraw() {

   let canvas = document.getElementById("canvas");
   let context = canvas.getContext("2d");
   
   context.clearRect(0, 0, canvas.width, canvas.height);
   context.fillStyle = "rgb(0, 0, 0)";
   //context.strokeRect(block_area.left, block_area.top, block_area.width, block_area.height);
   context.fillRect(bar.left, bar.top, bar.width, bar.height);
   context.beginPath();
   context.arc(ball.x, ball.y, ball.r, 0, 2 * Math.PI, false);
   context.fill();
   for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 10; x++) {
         if (!blocks[y * 10 + x].enable) continue;
         context.strokeRect(blocks[y * 10 + x].left, blocks[y * 10 + x].top, block.width, block.height);
      }
   }

   if (state != playing) {
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = 0.1 * canvas.width + "px sans-serif";
      if (state == game_over) {
         context.fillStyle = "rgb(255, 0, 0)";
         context.fillText("ゲームオーバー", canvas.width / 2, canvas.height / 2);
      } else if (state == game_clear) {
         context.fillStyle = "rgb(0, 0, 255)";
         context.fillText("ゲームクリア", canvas.width / 2, canvas.height / 2);            
      }
   }
}

function onTouchMove(event) {
   bar.cx = event.changedTouches[0].clientX;
   bar.left = bar.cx - 0.5 * bar.width;
   bar.right = bar.cx + 0.5 * bar.width;
   if (ball.vx == 0 && ball.vy == 0) {
      ball.x = bar.cx;
      ball.y = bar.cy - 0.5 * bar.height - ball.r;
   }

}

function onTouchEnd(event) {
   if (ball.vx == 0 && ball.vy == 0) {
      ball.vx = 5;
      ball.vy = -5;        
   }
}

function onMouseMove(event) {
   bar.cx = event.clientX;
   bar.left = bar.cx - 0.5 * bar.width;
   bar.right = bar.cx + 0.5 * bar.width;
   if (ball.vx == 0 && ball.vy == 0) {
      ball.x = bar.cx;
      ball.y = bar.cy - 0.5 * bar.height - ball.r;
   }
}

function onMouseUp(event) {
   if (ball.vx == 0 && ball.vy == 0) {
      ball.vx = 5;
      ball.vy = -5;        
   }
}

function init() {

   let width = window.innerWidth;
   let height = window.innerHeight;

   if ("ontouchstart" in window) {
       console.log("Touch Device");       
   } else {
       height -= 10;
   }

   let canvas = document.getElementById("canvas");   

   canvas.width = width;
   canvas.height = height;

   bar.cx = 0.5 * width;
   bar.cy = 0.9 * height;
   bar.width = 0.2 * width;
   bar.height = 0.01 * height;
   bar.left = bar.cx - 0.5 * bar.width;
   bar.right = bar.cx + 0.5 * bar.width;
   bar.top = bar.cy - 0.5 * bar.height;
   bar.bottom = bar.cy + 0.5 * bar.height;

   ball.r = 10;
   ball.x = bar.cx;
   ball.y = bar.cy - 0.5 * bar.height - ball.r;
   ball.vx = 0;
   ball.vy = 0;

   block_area.left = 0.1 * width;
   block_area.right = 0.9 * width;
   block_area.top = 0.1 * height;
   block_area.bottom = 0.5 * height;
   block_area.width = block_area.right - block_area.left;
   block_area.height = block_area.bottom - block_area.top;

   block.width = 0.1 * block_area.width;
   block.height = 0.1 * block_area.height;

   for (let y = 0; y < 10; y++) {
         for (let x = 0; x < 10; x++) {
               blocks[y * 10 + x] = {};
               blocks[y * 10 + x].left = block_area.left + x * block.width;
               blocks[y * 10 + x].top = block_area.top + y * block.height;
               blocks[y * 10 + x].right = blocks[y * 10 + x].left + block.width;
               blocks[y * 10 + x].bottom = blocks[y * 10 + x].top + block.height;
               blocks[y * 10 + x].enable = true;
         }
   }

   if ("ontouchstart" in window) {
      addEventListener("touchstart", onTouchMove, false);
      addEventListener("touchmove", onTouchMove, false);
      addEventListener("touchend", onTouchEnd, false);
   } else {
      addEventListener("mousemove", onMouseMove, false);
      addEventListener("mouseup", onMouseUp, false);
   }

   requestAnimationFrame(game_loop);
}

init();
