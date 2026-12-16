const g = 100.0;
let r, x, y, vx, vy;

function onDraw() {

    //let d = Math.sqrt(x * x + y * y);
    let d = x * x + y * y;

    vx += -g * x / d;
    vy += -g * y / d;
    x += vx;
    y += vy;

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");
    let width = canvas.width;
    let height = canvas.height;

    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(1.0, -1.0);
    context.translate(0.5 * width, -0.5 * height);
    context.beginPath();
    context.arc(0, 0, r, 0, 2.0 * Math.PI, false);
    context.stroke();
    context.beginPath();
    context.arc(x, y, 10, 0, 2.0 * Math.PI, false);
    context.fill();
    context.restore();

    requestAnimationFrame(onDraw);   
}

function init() {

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

    r = 0.2 * Math.min(width, height);
    x = 0.0;
    y = r;
    //vx = 0.08 * r;
    vx = 0.07 * r;
    vy = 0.0;

    requestAnimationFrame(onDraw);
}

init();
