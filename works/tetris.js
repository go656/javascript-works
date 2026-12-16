const playing = 0;
const game_over = 1;

let state = playing;
let field = [];
let field_w, field_h, field_l;
let tile_w, tile_h;
let block_type = -1, block_rot = -1;
let block_x = -1, block_y = -1;
let down_x = -1, down_y = -1;
let move_x = -1, move_y = -1;
let drag = false;
let block = [
   [
   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 1, 1, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 1, 1, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 1, 1, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 1, 1, 0,
    0, 0, 0, 0]
   ],
   [
   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 1, 1, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 0, 1, 1,
    0, 0, 1, 0],

   [0, 0, 0, 0,
    0, 0, 0, 0,
    0, 1, 1, 1,
    0, 0, 1, 0],

   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 1, 1, 0,
    0, 0, 1, 0]
   ],
   [
   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 0, 1, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 1, 1, 0,
    0, 1, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 0, 1, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 1, 1, 0,
    0, 1, 0, 0]
   ],
   [
   [0, 0, 0, 0,
    0, 0, 1, 1,
    0, 1, 1, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 0, 0,
    0, 1, 1, 0,
    0, 0, 1, 0],

   [0, 0, 0, 0,
    0, 0, 1, 1,
    0, 1, 1, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 0, 0,
    0, 1, 1, 0,
    0, 0, 1, 0]
   ],
   [
   [0, 0, 0, 0,
    0, 0, 0, 1,
    0, 1, 1, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 0, 0,
    0, 1, 0, 0,
    0, 1, 1, 0],

   [0, 0, 0, 0,
    0, 1, 1, 1,
    0, 1, 0, 0,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 0, 1, 0,
    0, 0, 1, 0]
   ],
   [
   [0, 0, 0, 0,
    0, 1, 1, 1,
    0, 0, 0, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 0, 1, 0,
    0, 0, 1, 0,
    0, 1, 1, 0],

   [0, 0, 0, 0,
    0, 1, 0, 0,
    0, 1, 1, 1,
    0, 0, 0, 0],

   [0, 0, 0, 0,
    0, 1, 1, 0,
    0, 1, 0, 0,
    0, 1, 0, 0]
   ],
   [
   [0, 0, 1, 0,
    0, 0, 1, 0,
    0, 0, 1, 0,
    0, 0, 1, 0],

   [0, 0, 0, 0,
    0, 0, 0, 0,
    1, 1, 1, 1,
    0, 0, 0, 0],

   [0, 0, 1, 0,
    0, 0, 1, 0,
    0, 0, 1, 0,
    0, 0, 1, 0],

   [0, 0, 0, 0,
    0, 0, 0, 0,
    1, 1, 1, 1,
    0, 0, 0, 0]
   ]      
];

function drop() {
   drag = false;
   block_type = Math.floor(7 * Math.random());
   block_rot = Math.floor(4 * Math.random());
   block_x = Math.floor(0.5 * field_w) - 2;
   block_y = 0;
}

function hit_field(block_x, block_y, block_rot) {
   for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
         if (block[block_type][block_rot][y * 4 + x] == 1 &&
             field[(block_y + y) * field_w + (block_x + x)] == 1) {
            return true;
         }
      }
   }
   return false;
}

function hit_block(mouse_x, mouse_y) {
   if (mouse_x < block_x || block_x + 4 <= mouse_x ||
       mouse_y < block_y || block_y + 4 <= mouse_y) return false;
   return true;
   /*
   let x = mouse_x - block_x;
   let y = mouse_y - block_y;
   if (block[block_type][block_rot][y * 4 + x] == 1) return true;

   return false;    
   */
}

function put() {
   for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
         if (block[block_type][block_rot][y * 4 + x] == 1) {
             field[(block_y + y) * field_w + (block_x + x)] = 1;
         }
      }
   }
}

function delete_line() {
   let updated_field = [];
   let updated_y = field_h - 1;

   for (let x = 0; x < field_w; x++) {
      updated_field[updated_y * field_w + x] = field[updated_y * field_w + x];
   }
   updated_y--;

   for (let y = field_h - 2; y >= 0; y--) {
      let line = true;
      for (let x = 0; x < field_w; x++) {
         if (field[y * field_w + x] == 0) {
            line = false;
            break;
         }
      }
      if (line) continue;
      for (let x = 0; x < field_w; x++) {
         updated_field[updated_y * field_w + x] = field[y * field_w + x]; 
      }
      updated_y--;
   }

   while(updated_y >= 0) {
      for (let x = 0; x < field_w; x++) {
         updated_field[updated_y * field_w + x] = 0; 
      }
      updated_field[updated_y * field_w + 0] = 1;
      updated_field[updated_y * field_w + field_w - 1] = 1;
      updated_y--;
   }

   field = updated_field.slice();
}

function game_loop() {
   if (!hit_field(block_x, block_y + 1, block_rot)) {
      block_y++;
   } else {
      put();
      delete_line();
      drop();
      if (hit_field(block_x, block_y, block_rot)) {
         state = game_over;
      }
   }
   onDraw();    
}

function onDraw() {

   let canvas = document.getElementById("canvas");
   let context = canvas.getContext("2d");
   
   context.clearRect(0, 0, canvas.width, canvas.height);
   /*context.beginPath();
   
   for (let x = 0; x <= field_w; x++) {
      context.moveTo(field_l + x * tile_w, 0);
      context.lineTo(field_l + x * tile_w, (field_h - 4)* tile_h);
   }
   
   for (let y = 4; y <= field_h; y++) {
      context.moveTo(field_l, (y - 4) * tile_h);
      context.lineTo(field_l + field_w * tile_w, (y - 4) * tile_h);
   }
   
   context.stroke();*/
   context.fillStyle = "rgb(0, 0, 0)";

   for (let y = 4; y < field_h; y++) {
      for (let x = 0; x < field_w; x++) {
         if (field[y * field_w + x] > 0) {
            let left = field_l + x * tile_w;
            let top = (y - 4) * tile_h;

            context.fillRect(left, top, tile_w, tile_h);
         }
      }
   }

   for (let y = 0; y < 4; y++) {
       for (let x = 0; x < 4; x++) {
           if (block[block_type][block_rot][y * 4 + x] == 1) {
              let left = field_l + (block_x + x) * tile_w;
              let top = (block_y - 4 + y) * tile_h;

              context.fillRect(left, top, tile_w, tile_h);
           }
       }
   }

   if (state == game_over) {
      context.fillStyle = "rgb(255, 0, 0)";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = 0.1 * canvas.width + "px sans-serif";
      context.fillText("ゲームオーバー", canvas.width / 2, canvas.height / 2);
   }
}

function onTouchStart(event) {
   console.log("onTouchStart");
   let x = Math.floor((event.changedTouches[0].clientX - field_l) / tile_w);
   let y = Math.floor(event.changedTouches[0].clientY / tile_h) + 4;
   if (hit_block(x, y)) {
       down_x = move_x = x;
       down_y = move_y = y;
       drag = true;
   }
}

function onTouchMove(event) {
   if (!drag) return;
   console.log("onTouchMove");
   let x = Math.floor((event.changedTouches[0].clientX - field_l) / tile_w);
   let y = Math.floor(event.changedTouches[0].clientY / tile_h) + 4;
   let dx = x - move_x;
   let dy = y - move_y;
   /*while (0 < dy) {
      if (!hit_field(block_x, block_y + 1, block_rot)) {
          block_y++;
          move_y++;
          dy--;
      } else {
          break;
      }
   }*/
   while (0 < dx) {
      if (!hit_field(block_x + 1, block_y, block_rot)) {
          block_x++;
          move_x++;
          dx--;
      } else {
          break;
      }
   }
   while (dx < 0) {
      if (!hit_field(block_x - 1, block_y, block_rot)) {
          block_x--;
          move_x--;
          dx++;
      } else {
          break;
      }
   }
   onDraw();
}

function onTouchEnd(event) {
   if (!drag) return;
   console.log("onTouchEnd");
   let x = Math.floor((event.changedTouches[0].clientX - field_l) / tile_w);
   let y = Math.floor(event.changedTouches[0].clientY / tile_h) + 4;
   if (down_x == move_x && move_x == x &&
       down_y == move_y && move_y == y) {
      if (!hit_field(block_x, block_y, (block_rot + 1) % 4)) {
         block_rot = (block_rot + 1) % 4;
      }
      onDraw();     
   }
   drag = false;
}

function onMouseDown(event) {
   console.log("onMouseDown");
   let x = Math.floor((event.clientX - field_l) / tile_w);
   let y = Math.floor(event.clientY / tile_h) + 4;
   if (hit_block(x, y)) {
       down_x = move_x = x;
       down_y = move_y = y;
       drag = true;
   }
}

function onMouseMove(event) {
   if (!drag) return;
   console.log("onMouseMove");
   let x = Math.floor((event.clientX - field_l) / tile_w);
   let y = Math.floor(event.clientY / tile_h) + 4;
   let dx = x - move_x;
   let dy = y - move_y;
   while (0 < dy) {
      if (!hit_field(block_x, block_y + 1, block_rot)) {
          block_y++;
          move_y++;
          dy--;
      } else {
          break;
      }
   }
   while (0 < dx) {
      if (!hit_field(block_x + 1, block_y, block_rot)) {
          block_x++;
          move_x++;
          dx--;
      } else {
          break;
      }
   }
   while (dx < 0) {
      if (!hit_field(block_x - 1, block_y, block_rot)) {
          block_x--;
          move_x--;
          dx++;
      } else {
          break;
      }
   }
   onDraw();
}

function onMouseUp(event) {
   if (!drag) return;
   console.log("onMouseUp");
   let x = Math.floor((event.clientX - field_l) / tile_w);
   let y = Math.floor(event.clientY / tile_h) + 4;
   if (down_x == move_x && move_x == x &&
       down_y == move_y && move_y == y) {
      if (!hit_field(block_x, block_y, (block_rot + 1) % 4)) {
         block_rot = (block_rot + 1) % 4;
      }
      onDraw();     
   }
   drag = false;
}

function onKeyboard(event) {
   if (state == game_over) return;
   if (event.key == " ") {
       if (hit_field(block_x, block_y + 1, block_rot)) {
           put();
           delete_line();
       }
       drop();
       if (hit_field(block_x, block_y, block_rot)) {
           state = game_over;
       }
       onDraw();
   }
   if (event.key == "ArrowUp") {
      if (!hit_field(block_x, block_y, (block_rot + 1) % 4)) {
         block_rot = (block_rot + 1) % 4;
      }
      onDraw();
   }
   if (event.key == "ArrowRight") {
      if (!hit_field(block_x + 1, block_y, block_rot)) block_x++;
      onDraw();
   }
   if (event.key == "ArrowLeft") {
      if (!hit_field(block_x - 1, block_y, block_rot)) block_x--;
      onDraw();
   }
   if (event.key == "ArrowDown") {
      if (!hit_field(block_x, block_y + 1, block_rot)) block_y++;
      onDraw();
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

   tile_w = 50;
   tile_h = 50;

   field_w = Math.floor(width / tile_w);
   field_h = Math.floor(height / tile_h) + 4;   
   field_l = Math.floor(0.5 * (width - field_w * tile_w));

   field.length = field_w * field_h;

   for (let i = 0; i < field.length; i++) field[i] = 0;

   for (let y = 0; y < field_h; y++) {
       field[y * field_w + 0] = 1;
       field[y * field_w + field_w - 1] = 1;
   }

   for (let x = 1; x < field_w - 1; x++) {
       field[(field_h - 1) * field_w + x] = 1;
   }

   drop();

   if ("ontouchstart" in window) {
      addEventListener("touchstart", onTouchStart, false);
      addEventListener("touchmove", onTouchMove, false);
      addEventListener("touchend", onTouchEnd, false);
   } else {
      addEventListener("mousedown", onMouseDown, false);
      addEventListener("mousemove", onMouseMove, false);
      addEventListener("mouseup", onMouseUp, false);
      addEventListener("keydown", onKeyboard, false);
   }

   setInterval(game_loop, 1000);

   onDraw();
}

init();
