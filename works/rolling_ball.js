const g = 1.0;
let ball = {p: {x: 0.0, y: 0.0}, v: {x: 0.0, y: 0.0}, r: 0.0};
let line = [
    {s: {}, e: {}}, {s: {}, e: {}},
    {s: {}, e: {}}, {s: {}, e: {}},
    {s: {}, e: {}}, {s: {}, e: {}},
    {s: {}, e: {}}
];

function add(a, b) {
    return {x: a.x + b.x, y: a.y + b.y};
}

function sub(a, b) {
    return {x: a.x - b.x, y: a.y - b.y};
}

function mul(d, n) {
    return {x: d * n.x, y: d * n.y};
}

function dot(a, b) {
    return a.x * b.x + a.y * b.y;
}

function cross(a, b) {
    return a.x * b.y - a.y * b.x;
}

function len(v) {
    return Math.sqrt(v.x * v.x + v.y * v.y);
}

function normalize(v) {
    let l = len(v);
    return {x: v.x / l, y: v.y / l};
}

function onDraw() {

    ball.v.y -= g;
    ball.p = add(ball.p, ball.v);

    for (let i = 0; i < line.length; i++) {
        let l = line[i];
        let t = dot(sub(ball.p, l.s), l.t);
        if (t < 0.0 || l.l < t) continue;
        let p = add(mul(t, l.t), l.s);
        let d = sub(ball.p, p);
        if (len(d) < ball.r) {
            let n = normalize(d);
            let v = mul(-dot(ball.v, n), n);
            ball.v = add(ball.v, v);
            ball.p = add(ball.p, mul(ball.r - len(d), n));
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
    for (let i = 2; i < line.length; i++) {
        let l = line[i];
        context.beginPath();
        context.moveTo(l.s.x, l.s.y);
        context.lineTo(l.e.x, l.e.y);
        context.stroke();
    }
    context.beginPath();
    context.arc(ball.p.x, ball.p.y, ball.r, 0.0, 2.0 * Math.PI, false);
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

    line[0].s.x = 0.0; line[0].s.y = height;
    line[0].e.x = 0.0; line[0].e.y = 0.0;

    line[1].s.x = width; line[1].s.y = 0.0;
    line[1].e.x = width; line[1].e.y = height;

    line[2].s.x = 0.0; line[2].s.y = 0.1 * height;
    line[2].e.x = width; line[2].e.y = 0.0;

    line[3].s.x = 0.1 * width; line[3].s.y = 0.2 * height;
    line[3].e.x = width; line[3].e.y = 0.3 * height;

    line[4].s.x = 0.0; line[4].s.y = 0.5 * height;
    line[4].e.x = 0.9 * width; line[4].e.y = 0.4 * height;

    line[5].s.x = 0.1 * width; line[5].s.y = 0.6 * height;
    line[5].e.x = width; line[5].e.y = 0.7 * height;

    line[6].s.x = 0.0; line[6].s.y = 0.9 * height;
    line[6].e.x = 0.9 * width; line[6].e.y = 0.8 * height;

    for (let i = 0; i < line.length; i++) {
        line[i].l = len(sub(line[i].e, line[i].s));
        line[i].t = normalize(sub(line[i].e, line[i].s));
    }

    ball.r = 0.05 * Math.min(width, height);
    ball.p.x = ball.r;
    ball.p.y = height;

    addEventListener("click", onDraw, false);

    requestAnimationFrame(onDraw);
}

init();
