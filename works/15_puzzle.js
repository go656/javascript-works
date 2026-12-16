
let board = [
    1,  2,  3,  4,
    5,  6,  7,  8,
    9, 10, 11, 12,
   13, 14, 15,  0
];

let blank = {x: 3, y: 3};

const playing = 0;
const clear = 1;

let state = playing;

function onDraw() {
   let canvas = document.getElementById("canvas");
   let context = canvas.getContext("2d");
   
   let width = window.innerWidth;
   let height = window.innerHeight - 10;

   if (width > height) width = height;
   else height = width;

   canvas.width = width;
   canvas.height = height;
   
   context.beginPath();
   
   for (let x = 0; x <= 4; x++) {
      context.moveTo(x * width / 4, 0);
      context.lineTo(x * width / 4, height);
   }
   
   for (let y = 0; y <= 4; y++) {
      context.moveTo(0, y * height / 4);
      context.lineTo(width, y * height / 4);
   }
   
   context.stroke();

   context.textAlign = "center";
   context.textBaseline = "middle";
   context.font = 0.1 * width + "px sans-serif";
   
   for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
         if (board[y * 4 + x] != 0) {
            let cx = (x + 0.5) * width / 4;
            let cy = (y + 0.5) * height / 4;

            context.fillText(board[y * 4 + x], cx, cy);
         }
      }
   }
   
   if (state == clear) {
      context.font = 0.2 * width + "px sans-serif";
      context.fillText("クリア", width / 2, height / 2);
   }
}

function check() {
   for (let i = 0; i < 15; i++) {
      if (board[i] != i + 1) return false;
   }
   if (board[15] != 0) return false;
   return true;
}

function slide(x, y) {
   if (y == blank.y) {
      while (x < blank.x) {
         board[blank.y * 4 + blank.x] = board[blank.y * 4 + (blank.x - 1)];
         blank.x--;
      }
      while (blank.x < x) {
         board[blank.y * 4 + blank.x] = board[blank.y * 4 + (blank.x + 1)];
         blank.x++;
      }
      board[blank.y * 4 + blank.x] = 0;
   } else if (x == blank.x) {
      while (y < blank.y) {
         board[blank.y * 4 + blank.x] = board[(blank.y - 1) * 4 + blank.x];
         blank.y--;
      }
      while (blank.y < y) {
         board[blank.y * 4 + blank.x] = board[(blank.y + 1) * 4 + blank.x];
         blank.y++;
      }
      board[blank.y * 4 + blank.x] = 0;      
   }
}

function onClick(event) {
   if (state == clear) return;
   let rect = event.target.getBoundingClientRect();
   let x = Math.floor(4 * (event.clientX - rect.left) / rect.width);
   let y = Math.floor(4 * (event.clientY - rect.top) / rect.height);
   slide(x, y);
   if (check()) state = clear;
   onDraw();
}

function onTouch(event) {
   if (state == clear) return;
   let rect = event.target.getBoundingClientRect();
   let x = Math.floor(4 * (event.changedTouches[0].clientX - rect.left) / rect.width);
   let y = Math.floor(4 * (event.changedTouches[0].clientY - rect.top) / rect.height);
   slide(x, y);
   if (check()) state = clear;
   onDraw();
}

for (let i = 0; i < 1000; i++) {
   let x = blank.x;
   let y = blank.y;
   if (Math.random() < 0.5) {
      x = Math.floor(4 * Math.random());
   } else {
      y = Math.floor(4 * Math.random());         
   }
   slide(x, y);
}

onDraw();

addEventListener("resize", onDraw, false);
addEventListener("click", onClick, false);
addEventListener("touchend", onTouch, false);
