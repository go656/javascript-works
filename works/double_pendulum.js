let theta1 = 0.0;
let theta2 = 0.0;
let d_theta1 = 0.0;
let d_theta2 = 0.0;
let m1 = 1.0;
let m2 = 1.0;
let g = -0.5;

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

   context.clearRect(0, 0, canvas.width, canvas.height);
   
   let cx = 0.5 * canvas.width;
   let cy = 0.5 * canvas.height;

   context.translate(cx, cy);

   let r = 0.4 * (canvas.width < canvas.height ? canvas.width : canvas.height);
   let l1 = 0.5 * r;
   let l2 = l1;

   let denominator = l1 * (2.0 * m1 + m2 - m2 * Math.cos(2.0 * theta1 - 2.0 * theta2));
   let dd_theta1 = -g * (2.0 * m1 + m2) * Math.sin(theta1) - m2 * g * Math.sin(theta1 - 2 * theta2) - 2.0 * Math.sin(theta1 - theta2) * m2 * (d_theta2 * d_theta2 * l2 + d_theta1 * d_theta1 * l1 * Math.cos(theta1 - theta2))
   let dd_theta2 = 2.0 * Math.sin(theta1 - theta2) * (d_theta1 * d_theta1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(theta1) + d_theta2 * d_theta2 * l2 * m2 * Math.cos(theta1 - theta2));
   
   dd_theta1 /= denominator;
   dd_theta2 /= denominator;

   d_theta1 += dd_theta1;
   d_theta2 += dd_theta2;

   theta1 += d_theta1;
   theta2 += d_theta2;

   let x1 = l1 * Math.sin(theta1);
   let y1 = -l1 * Math.cos(theta1);
   let x2 = x1 + l2 * Math.sin(theta2);
   let y2 = y1 - l2 * Math.cos(theta2);

   context.beginPath();
   context.moveTo(0.0, 0.0);
   context.lineTo(x1, y1);
   context.lineTo(x2, y2);
   context.stroke();

   context.beginPath();
   context.arc(x1, y1, 0.05 * r, 0, 2 * Math.PI, false);
   context.arc(x2, y2, 0.05 * r, 0, 2 * Math.PI, false);
   context.fill();

   requestAnimationFrame(onDraw);   
}

theta1 = Math.random() * 2.0 * Math.PI;
theta2 = Math.random() * 2.0 * Math.PI;

requestAnimationFrame(onDraw);
