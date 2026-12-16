const circle = 1;
const blank = 0;
const cross = -1;

let grid = [
   0, 0, 0,
   0, 0, 0,
   0, 0, 0
];

const playing = 0;
const draw = -2;

let turn = circle;
let winner = playing;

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
   for (let x = 1; x < 3; x++) {
      context.moveTo(x * width / 3, 0);
      context.lineTo(x * width / 3, height);
   }
   for (let y = 1; y < 3; y++) {
      context.moveTo(0, y * height / 3);
      context.lineTo(width, y * height / 3);
   }
   context.stroke();
   for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
         if (grid[y * 3 + x] == circle) {
            let cx = (x + 0.5) * width / 3;
            let cy = (y + 0.5) * height / 3;
            let r = 0.8 * 0.5 * width / 3;
            context.beginPath();
            context.arc(cx, cy, r, 0, 2 * Math.PI, false);
            context.stroke();
         } else if (grid[y * 3 + x] == cross) {
            context.beginPath();
            context.moveTo((x + 0.1) * width / 3, (y + 0.1) * height / 3);
            context.lineTo((x + 0.9) * width / 3, (y + 0.9) * height / 3);
            context.moveTo((x + 0.9) * width / 3, (y + 0.1) * height / 3);
            context.lineTo((x + 0.1) * width / 3, (y + 0.9) * height / 3);
            context.stroke();
         }
      }
   }
   if (winner != playing) {
      context.font = 0.1 * width + "px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "rgb(0, 0, 0)";
      if (winner == circle) {
         context.fillText("○の勝ち", width / 2, height / 2);
      } else if (winner == cross) {
         context.fillText("×の勝ち", width / 2, height / 2);
      } else {
         context.fillText("引き分け", width / 2, height / 2);
      }
   }
}

function check() {
   for (let y = 0; y < 3; y++) {
      if (grid[y * 3 + 0] != blank &&
          grid[y * 3 + 0] == grid[y * 3 + 1] &&
          grid[y * 3 + 1] == grid[y * 3 + 2]) {
         return grid[y * 3 + 0];
      }
   }
   for (let x = 0; x < 3; x++) {
      if (grid[0 * 3 + x] != blank &&
          grid[0 * 3 + x] == grid[1 * 3 + x] &&
          grid[1 * 3 + x] == grid[2 * 3 + x]) {
         return grid[0 * 3 + x];
      }
   }
   if (grid[0 * 3 + 0] != blank &&
       grid[0 * 3 + 0] == grid[1 * 3 + 1] &&
       grid[1 * 3 + 1] == grid[2 * 3 + 2]) {
      return grid[0 * 3 + 0];
   }
   if (grid[0 * 3 + 2] != blank &&
       grid[0 * 3 + 2] == grid[1 * 3 + 1] &&
       grid[1 * 3 + 1] == grid[2 * 3 + 0]) {
      return grid[0 * 3 + 2];
   }
   for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
         if (grid[y * 3 + x] == blank) {
            return playing;
         }
      }
   }
   return draw;
}

function print() {
   for (let y = 0; y < 3; y++) {
      let msg = "";
      for (let x = 0; x < 3; x++) {
         if (grid[y * 3 + x] == circle) {
            msg += "○";
         } else if (grid[y * 3 + x] == cross) {
            msg += "×";           
         } else {
            msg += " ";                       
         }
      }
      console.log(msg);
   }
}

function nega_max(turn, depth) {
   let winner = check();
   if (winner == turn) {
      return {value: 10 - depth, x: -1, y: -1};
   } else if (winner == -1 * turn) {
      return {value: depth - 10, x: -1, y: -1};
   } else if (winner == draw) {
      return {value: 0, x: -1, y: -1};
   }
   let max = Number.NEGATIVE_INFINITY;
   let max_x = -1, max_y = -1;
   for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
         if (grid[y * 3 + x] == blank) {
            grid[y * 3 + x] = turn;
            let e = nega_max(-1 * turn, depth + 1);
            grid[y * 3 + x] = blank;
            if (-e.value > max) {
               max = -e.value;
               max_x = x;
               max_y = y;
            }
         }
      }
   }
   return {value: max, x: max_x, y: max_y};
}

function ai_write() {
   let e = nega_max(turn, 0);
   console.log(e);
   grid[e.y * 3 + e.x] = turn;
}

function random_write() {
   let x, y;
   do {
      x = Math.floor(Math.random() * 3);
      y = Math.floor(Math.random() * 3);
   } while (grid[y * 3 + x] != blank);
   grid[y * 3 + x] = turn;
}

function write(x, y) {
   if (grid[y * 3 + x] == blank) {
      grid[y * 3 + x] = turn;
      winner = check();
      turn *= -1;
      if (winner == playing) {
         //random_write();
         ai_write();
         winner = check();
         turn *= -1;
      }
      onDraw();
   }
}

function onClick(event) {
   if (winner != playing) return;
   let rect = event.target.getBoundingClientRect();
   let x = Math.floor(3 * (event.clientX - rect.left) / rect.width);
   let y = Math.floor(3 * (event.clientY - rect.top) / rect.height);
   write(x, y);
}

function onTouch(event) {
   if (winner != playing) return;
   let rect = event.target.getBoundingClientRect();
   let x = Math.floor(3 * (event.changedTouches[0].clientX - rect.left) / rect.width);
   let y = Math.floor(3 * (event.changedTouches[0].clientY - rect.top) / rect.height);
   write(x, y);
}

onDraw();

addEventListener("resize", onDraw, false);
addEventListener("click", onClick, false);
addEventListener("touchend", onTouch, false);
