const g = 1.0;
let box = {
    x: 0.0, y: 0.0, vx: 0.0, vy: 0.0,
    a: 0.0, va: 0.0, r: 0.0,
    v: [
        {x: 0.0, y: 0.0, vx: 0.0, vy: 0.0},
        {x: 0.0, y: 0.0, vx: 0.0, vy: 0.0},
        {x: 0.0, y: 0.0, vx: 0.0, vy: 0.0},
        {x: 0.0, y: 0.0, vx: 0.0, vy: 0.0}
    ]
};

function onDraw() {

    box.vy -= g;
    box.x += box.vx;
    box.y += box.vy;
    box.a += box.va;

    box.v[0].x = -box.r;
    box.v[0].y = box.r;
    box.v[1].x = box.r;
    box.v[1].y = box.r;
    box.v[2].x = box.r;
    box.v[2].y = -box.r;
    box.v[3].x = -box.r;
    box.v[3].y = -box.r;

    for (let i = 0; i < 4; i++) {
        let x = box.v[i].x;
        let y = box.v[i].y;
        let a = box.a

        box.v[i].x = x * Math.cos(a) - y * Math.sin(a) + box.x;
        box.v[i].y = x * Math.sin(a) + y * Math.cos(a) + box.y;
        // (a1, a2, a3) × (b1, b2, b3) = (a2*b3 - a3*b2, a3*b1 - a1*b3, a1*b2 - a2*b1)
        // (0, 0, va) × (x, y, 0) = (-va*y, va*x, 0)
        box.v[i].vx = box.vx - box.va * y;
        box.v[i].vy = box.vy + box.va * x;
    }

    for (let i = 0; i < 4; i++) {
        let x = box.v[i].x;
        let y = box.v[i].y;
        let vx = box.v[i].vx;
        let vy = box.v[i].vy;

        if (y < 0.0) {
            let nx = 0.0;
            let ny = 1.0;
            let d = Math.sqrt(2.0) * box.r;
            let rx = (x - box.x) / d;
            let ry = (y - box.y) / d;
            let fx = 0.0;
            let fy = -vy;
            let fc = fx * (-rx) + fy * (-ry);

            box.vx += fc * (-rx);
            box.vy += fc * (-ry);

            let va = rx * fy - ry * fx;

            box.va += va / d;

            box.y -= y;
        }
    }

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");
    let width = canvas.width;
    let height = canvas.height;

    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(1.0, -1.0);
    context.translate(0.0, -height);
    context.beginPath();
    context.moveTo(box.v[0].x, box.v[0].y);
    context.lineTo(box.v[1].x, box.v[1].y);
    context.lineTo(box.v[2].x, box.v[2].y);
    context.lineTo(box.v[3].x, box.v[3].y);
    context.lineTo(box.v[0].x, box.v[0].y);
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

    box.r = 0.1 * Math.min(width, height);
    box.x = (width - 2 * box.r) * Math.random() + box.r;
    box.y = (height - 2 * box.r) * Math.random() + box.r;
    //box.vx = 10.0 * (2.0 * Math.random() - 1.0);
    //box.vy = 10.0 * (2.0 * Math.random() - 1.0);
    box.a = Math.PI * (2.0 * Math.random() - 1.0);
    //box.va = 0.01 * Math.PI * (2.0 * Math.random() - 1.0);

    addEventListener("click", onDraw, false);

    requestAnimationFrame(onDraw);
}

init();
