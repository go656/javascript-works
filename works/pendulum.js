const g = 0.001;
const r = 0.8;
let theta = 0.0;
let omega = 0.0;

function dot(a, b) {
    return a.x * b.x + a.y * b.y;
}

function cross(a, b) {
    return a.x * b.y - a.y * b.x;
}

function onDraw() {

    let p = {x: 0.0, y: 0.0};
    
    p.x = r * Math.cos(theta);
    p.y = r * Math.sin(theta);
    
    let f = {x: 0.0, y: -g};

    omega += cross(p, f);
    theta += omega;

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");
    let width = canvas.width;
    let height = canvas.height;
    let square = Math.min(width, height);

    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(1.0, -1.0);
    context.translate(0.5 * width, -0.25 * height);
    context.beginPath();
    context.moveTo(0.0, 0.0);
    context.lineTo(p.x * 0.5 * square, p.y * 0.5 * square);
    context.stroke();
    context.beginPath();
    context.arc(p.x * 0.5 * square, p.y * 0.5 * square,
    0.1 * r * 0.5 * square, 0.0, 2.0 * Math.PI, false);
    context.stroke();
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

    theta = Math.PI * (Math.random() + 1.0);

    addEventListener("click", onDraw, false);

    requestAnimationFrame(onDraw);
}

init();
