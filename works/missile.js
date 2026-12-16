const game_over = -1;
const playing = 0;
const game_clear = 1;

let state = playing;
let player = {}
let enemy = {}
let counter = 0;

function game_loop() {
  
   if (player.hp > 0 && counter % 5 == 0) {
      let bullet = {};
   
      bullet.x = player.x;
      bullet.y = player.y;
      bullet.vx = 0;
      bullet.vy = -10;
      bullet.r = 10;

      player.bullets.push(bullet);
   }

   if (enemy.hp > 0) {
      let cx = 0.5 * canvas.width;
      let cy = 0.2 * canvas.height;
      let rx = 0.4 * canvas.width;
      let ry = 0.1 * canvas.height;
      enemy.x = cx + rx * Math.cos(2 * Math.PI * counter / 2400);
      enemy.y = cy + ry * Math.sin(2 * Math.PI * counter / 1200);

      if (counter % 30 == 0) {
         for (let i = 0; i <= 5; i++) {
            let bullet = {};
   
            bullet.x = enemy.x;
            bullet.y = enemy.y;
         
            let r = 2, theta = Math.PI * (1 + i / 5);
         
            bullet.vx = r * Math.cos(theta);
            bullet.vy = r * Math.sin(theta);

            bullet.r = 10;
      
            enemy.bullets.push(bullet);
         }
      }
   }

   for (let i = player.bullets.length - 1; i >= 0; i--) {
      let bullet = player.bullets[i];

      bullet.x += bullet.vx;
      bullet.y += bullet.vy;

      if (enemy.hp > 0) {
         let dx = bullet.x - enemy.x;
         let dy = bullet.y - enemy.y;
         let r = bullet.r + enemy.r;

         if (dx * dx + dy * dy < r * r) {
            enemy.hp--;
            player.bullets.splice(i, 1);
            continue;
         }
      }

      if (bullet.x < 0 || canvas.width < bullet.x ||
          bullet.y < 0 || canvas.height < bullet.y) {
          player.bullets.splice(i, 1);
      }      
   }

   for (let i = enemy.bullets.length - 1; i >= 0; i--) {
      let bullet = enemy.bullets[i];

      bullet.fx = 0.0001 * (player.x - bullet.x);
      bullet.fy = 0.0001 * (player.y - bullet.y);

      bullet.vx += bullet.fx;
      bullet.vy += bullet.fy;

      bullet.x += bullet.vx;
      bullet.y += bullet.vy;

      if (player.hp > 0) {
         let dx = bullet.x - player.x;
         let dy = bullet.y - player.y;
         let r = bullet.r + player.r;

         if (dx * dx + dy * dy < r * r) {
            player.hp--;
            enemy.bullets.splice(i, 1);
            continue;
         }
      }

      if (bullet.x < 0 || canvas.width < bullet.x ||
          bullet.y < 0 || canvas.height < bullet.y) {
          enemy.bullets.splice(i, 1);
      }
   }

   if (enemy.hp <= 0) state = game_clear;
   if (player.hp <= 0) state = game_over;

   onDraw(); 
   requestAnimationFrame(game_loop);
   counter++;
}

function onDraw() {

   let canvas = document.getElementById("canvas");
   let context = canvas.getContext("2d");
   
   context.clearRect(0, 0, canvas.width, canvas.height);
   
   if (player.hp > 0) {
      context.fillStyle = "rgb(0, 0, 0)";
      context.beginPath();
      context.arc(player.x, player.y, player.r, 0, 2 * Math.PI, false);
      context.fill();
   }

   if (enemy.hp > 0) {
      context.fillStyle = "rgb(0, 0, 0)";
      context.beginPath();
      context.arc(enemy.x, enemy.y, enemy.r, 0, 2 * Math.PI, false);
      context.fill();
   }

   context.fillStyle = "rgb(0, 0, 0)";

   for (let i = 0; i < player.bullets.length; i++) {
      let bullet = player.bullets[i];

      context.beginPath();
      context.arc(bullet.x, bullet.y, bullet.r, 0, 2 * Math.PI, false);         
      context.fill();
   }

   for (let i = 0; i < enemy.bullets.length; i++) {
      let bullet = enemy.bullets[i];

      context.beginPath();
      context.arc(bullet.x, bullet.y, bullet.r, 0, 2 * Math.PI, false);         
      context.fill();
   }

   context.fillRect(0, 0, canvas.width * enemy.hp / enemy.max_hp, 10);
   context.fillRect(0, canvas.height - 10, canvas.width * player.hp / player.max_hp, canvas.height);

   if (state == game_over) {
      context.fillStyle = "rgb(0, 0, 0)";
      context.fillText("ゲームオーバー", canvas.width / 2, canvas.height / 2);
   } else if (state == game_clear) {
      context.fillStyle = "rgb(0, 0, 0)";
      context.fillText("ゲームクリア", canvas.width / 2, canvas.height / 2);            
   }
}

function onTouchMove(event) {
   if (player.hp <= 0) return;
   player.x = event.changedTouches[0].clientX;
}

function onMouseMove(event) {
   if (player.hp <= 0) return;
   let target = event.target;
   if (target.id != "canvas") return;
   let rect = target.getBoundingClientRect();
   player.x = event.clientX - rect.left;
   if (player.x - player.r < 0) player.x = player.r;
   if (canvas.width < player.x + player.r) player.x = canvas.width - player.r;
}

function init() {

   let width = window.innerWidth;
   let height = window.innerHeight;

   if ("ontouchstart" in window) {
       console.log("Touch Device");       
   } else {
       height -= 10;
   }

   if (width > height) width = height;

   let canvas = document.getElementById("canvas");   

   canvas.width = width;
   canvas.height = height;

   let context = canvas.getContext("2d");

   context.textAlign = "center";
   context.textBaseline = "middle";
   context.font = 0.1 * canvas.width + "px sans-serif";

   player.x = 0.5 * width;
   player.y = 0.8 * height;
   player.r = 10;
   player.bullets = [];
   player.max_hp = 10;
   player.hp = player.max_hp;

   enemy.x = 0.5 * width;
   enemy.y = 0.2 * height;
   enemy.r = 20;
   enemy.bullets = [];
   enemy.max_hp = 200;
   enemy.hp = enemy.max_hp;

   if ("ontouchstart" in window) {
      addEventListener("touchstart", onTouchMove, false);
      addEventListener("touchmove", onTouchMove, false);
   } else {
      addEventListener("mousemove", onMouseMove, false);
   }

   requestAnimationFrame(game_loop);
}

init();
