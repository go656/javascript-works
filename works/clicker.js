let cookie = {click: 10000};

function setCookie(key, value) {
   let date = new Date();
   date.setFullYear(date.getFullYear() + 1000);
   document.cookie = key + "=" + value + ";expires=" + date.toGMTString() + ";";
   //cookie[key] = value;
}

function getCookie() {
   let cookie = {};
   let str = document.cookie;
   str = str.replace(/\s+/g, "");
   str = str.split(";");
   for (let i = 0; i < str.length; i++) {
      let exp = str[i].split("=");
      cookie[exp[0]] = parseInt(exp[1]);
   }
   return cookie;
}

function getCount() {
   let count = 0;
   let cost = {10: 10, 100: 100, 1000: 1000};
   let cookie = getCookie();
   for (key in cookie) {
      if (key == "click") {
         count += cookie[key];
      } else {
         let auto = cookie[key];
         let sec = (Date.now() - key) / 1000;
         count += auto * Math.floor(sec / auto);
         count -= cost[auto];
         cost[auto] *= 2;
      }
   }
   return count;
}

function getCost() {
   let cost = {10: 10, 100: 100, 1000: 1000};
   let cookie = getCookie();
   for (key in cookie) {
      if (key == "click") continue;
      let auto = cookie[key];
      cost[auto] *= 2;
   }
   return cost;   
}

function textRect(context, font_size, text) {

   let metrics = context.measureText(text);
   let rect = {};
   
   rect.width = metrics.width;
   rect.height = font_size;
   rect.x = -0.5 * rect.width;
   rect.y = -0.5 * rect.height;
   rect.left = rect.x;
   rect.top = rect.y;
   rect.right = rect.left + rect.width;
   rect.bottom = rect.top + rect.height;

   return rect;      
}

function onDraw() {

   let width = window.innerWidth;
   let height = window.innerHeight;

   if ("ontouchstart" in window) {
       //console.log("Touch Device");       
   } else {
       height -= 10;
   }

   let canvas = document.getElementById("canvas");

   canvas.width = width;
   canvas.height = height;

   let context = canvas.getContext("2d");

   context.textAlign = "center";
   context.textBaseline = "middle";

   context.clearRect(0, 0, canvas.width, canvas.height);
   
   context.save();

   let cx = 0.5 * canvas.width;
   let cy = 0.5 * canvas.height;

   context.translate(cx, cy);

   let r = 0.4 * (canvas.width < canvas.height ? canvas.width : canvas.height);

   context.beginPath();
   context.arc(0, 0, r, 0, 2 * Math.PI, false);
   context.stroke();

   context.beginPath();
   context.moveTo(0, -1.05 * r);
   context.lineTo(0, -0.95 * r);
   context.stroke();

   let count = getCount();
   let size_count = 0.3 * r;

   context.font = size_count + "px sans-serif";   

   //let rect_count = textRect(context, size_count, count);

   //context.strokeRect(rect_count.x, rect_count.y, rect_count.width, rect_count.height);
   context.fillText(count, 0, 0);

   let cost = getCost();
   let size_auto = 0.1 * r;

   context.font = size_auto + "px sans-serif";

   let text10 = "10 (" + cost["10"] + ")";
   //let rect10 = textRect(context, size_auto, text10);

   //context.strokeRect(rect10.x, rect10.y + 0.35 * r, rect10.width, rect10.height);
   context.fillText(text10, 0, 0.35 * r);

   let text100 = "100 (" + cost["100"] + ")";
   //let rect100 = textRect(context, size_auto, text100);

   //context.strokeRect(rect100.x, rect100.y + 0.55 * r, rect100.width, rect100.height);
   context.fillText(text100, 0, 0.55 * r);

   let text1000 = "1000 (" + cost["1000"] + ")";
   //let rect1000 = textRect(context, size_auto, text1000);

   //context.strokeRect(rect1000.x, rect1000.y + 0.75 * r, rect1000.width, rect1000.height);
   context.fillText(text1000, 0, 0.75 * r);

   let cookie = getCookie();
   for (key in cookie) {
      if (key == "click") continue;
      let auto = cookie[key];
      let sec = (Date.now() - key) / 1000;
      let sec_auto = sec / auto;
      let decimal = sec_auto - Math.floor(sec_auto);
      let angle = 2 * Math.PI * decimal;
      context.save();
      context.rotate(angle);
      context.beginPath();
      context.moveTo(0, -1.05 * r);
      context.lineTo(0, -0.95 * r);
      context.stroke();
      context.fillText(auto, 0, -1.1 * r);
      context.restore();
   }

   context.restore();

   requestAnimationFrame(onDraw);   
}

function onMouseUpOrTouchEnd(x, y) {
   let canvas = document.getElementById("canvas");
   let context = canvas.getContext("2d");
   let cx = 0.5 * canvas.width;
   let cy = 0.5 * canvas.height;
   let r = 0.4 * (canvas.width < canvas.height ? canvas.width : canvas.height);
   let count = getCount(); 
   let size_count = 0.3 * r;
   context.font = size_count + "px sans-serif";   
   let rect_count = textRect(context, size_count, count);

   if (rect_count.left + cx < x && x < rect_count.right + cx &&
       rect_count.top + cy < y && y < rect_count.bottom + cy) {
      let cookie = getCookie();
      setCookie("click", cookie["click"] + 1);
   }

   let cost = getCost();
   let size_auto = 0.1 * r;

   context.font = size_auto + "px sans-serif";   

   let text10 = "10 (" + cost["10"] + ")";
   let rect10 = textRect(context, size_auto, text10);
    
   if (rect10.left + cx < x && x < rect10.right + cx &&
       rect10.top + cy + 0.35 * r < y && y < rect10.bottom + cy + 0.35 * r &&
       count >= cost[10]) {
      setCookie(Date.now(), 10);
   }

   let text100 = "100 (" + cost["100"] + ")";
   let rect100 = textRect(context, size_auto, text100);
    
   if (rect100.left + cx < x && x < rect100.right + cx &&
       rect100.top + cy + 0.55 * r < y && y < rect100.bottom + cy + 0.55 * r &&
       count >= cost[100]) {
      setCookie(Date.now(), 100);
   }
   
   let text1000 = "1000 (" + cost["1000"] + ")";
   let rect1000 = textRect(context, size_auto, text1000);
    
   if (rect1000.left + cx < x && x < rect1000.right + cx &&
       rect1000.top + cy + 0.75 * r < y && y < rect1000.bottom + cy + 0.75 * r &&
       count >= cost[1000]) {
      setCookie(Date.now(), 1000);
   }   
}

function onTouchEnd(event) {
   let x = event.changedTouches[0].clientX;
   let y = event.changedTouches[0].clientY;
   
   onMouseUpOrTouchEnd(x, y);
}

function onMouseUp(event) {
   let x = event.clientX;
   let y = event.clientY;
   
   onMouseUpOrTouchEnd(x, y);      
}

function init() {

   let cookie = getCookie();
   if (!cookie["click"]) setCookie("click", 0);

   console.log(cookie);

   if ("ontouchstart" in window) {
      addEventListener("touchend", onTouchEnd, false);
   } else {
      addEventListener("mouseup", onMouseUp, false);
   }

   requestAnimationFrame(onDraw);
}

init();
