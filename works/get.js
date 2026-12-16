let state = 0;

function onDraw() {

   let canvas = document.getElementById("canvas");   
   let context = canvas.getContext("2d");

   context.clearRect(0, 0, canvas.width, canvas.height);
   
   if (state == 0) {
      context.fillText("ゲットする", canvas.width / 2, canvas.height / 2);
   } else if (state < 10) {
      let x = (0.1 + 0.8 * Math.random()) * canvas.width;
      let y = (0.1 + 0.8 * Math.random()) * canvas.height;
      context.fillText("ガチャ", x, y);
      state++;
   } else {
      context.fillText("100円を失った。", canvas.width / 2, canvas.height / 2);
   }
}

function onTouchStart(event) {
      if (state == 0) state++;
      if (state == 10) state = 0;
}

function onMouseDown(event) {
      if (state == 0) state++;
      if (state == 10) state = 0;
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

   let context = canvas.getContext("2d");

   context.fillStyle = "rgb(0, 0, 0)";
   context.textAlign = "center";
   context.textBaseline = "middle";
   context.font = 0.1 * canvas.width + "px sans-serif";

   if ("ontouchstart" in window) {
      addEventListener("touchstart", onTouchStart, false);
   } else {
      addEventListener("mousedown", onMouseDown, false);
   }
   
   setInterval(onDraw, 200);
}

init();
