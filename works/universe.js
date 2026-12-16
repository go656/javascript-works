const earth = {
    x: 0.0, y: 0.0, z: 0.0, r: 6.3781e6
};
const sun = {
    x: 0.0, y: 0.0, z: 0.0, r: 6.96392e8,
    d: 1.495978707e11, theta: 0.5 * Math.PI, phi: 0.5 * Math.PI,
    T: 5772, l: {r: 0.0, g: 0.0, b: 0.0}
}
let camera = {
    from: {x: 0.0, y: -0.2e8, z: 0.0},
    to: {x: 0.0, y: 0.0, z: 0.0},
    up: {x: 0.0, y: 0.0, z: 1.0},
    u: {x: 0.0, y: 0.0, z: 0.0},
    v: {x: 0.0, y: 0.0, z: 0.0},
    w: {x: 0.0, y: 0.0, z: 0.0},
    fov: 60.0, f: 0.0
};
let width, height, square;
let img = {};
let rpp = 0; //rays per pixel
const max_depth = 10;

const l_r = 650;
const l_g = 550;
const l_b = 400;

function plancks_law(l, T) {
    const h = 6.626070040e-34;
    const k = 1.38064852e-23;
    const c = 299792458;

    return (2.0*h*c*c)/(l*l*l*l*l)/(Math.exp((h*c)/(l*k*T))-1.0);
}

function black_body_radiation(lambda_min, lambda_max, T) {
    let spectrum = [];

    for (let lambda = lambda_min; lambda <= lambda_max; lambda++) {
        spectrum[lambda] = plancks_law(lambda*1.0e-9, T);
    }
    return spectrum;
}

function minus(v) {
    return {x: -v.x, y: -v.y, z: -v.z};
}

function add(a, b) {
    return {x: a.x + b.x, y: a.y + b.y, z: a.z + b.z};
}

function sub(a, b) {
    return {x: a.x - b.x, y: a.y - b.y, z: a.z - b.z};
}

function mul(d, n) {
    return {x: d * n.x, y: d * n.y, z: d * n.z};
}

function dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a, b) {
    let c = {};

    c.x = a.y * b.z - a.z * b.y;
    c.y = a.z * b.x - a.x * b.z;
    c.z = a.x * b.y - a.y * b.x;

    return c;
}

function len2(v) {
    return v.x * v.x + v.y * v.y + v.z * v.z;
}

function len(v) {
    return Math.sqrt(len2(v));
}

function normalize(v) {
    let l = len(v);
    return {x: v.x / l, y: v.y / l, z: v.z / l};
}

function toXYZ(theta, phi) {
    let ret = {};

    ret.x = Math.sin(theta) * Math.cos(phi);
    ret.y = Math.sin(theta) * Math.sin(phi);
    ret.z = Math.cos(theta);
    
    return ret;
}

function transform(d, u, v, w) {
    u = mul(d.x, u);
    v = mul(d.y, v);
    w = mul(d.z, w);

    return add(add(u, v), w);
}

function hit_sphere(ray, sphere) {
    let o = sub(ray.o, sphere);
    let a = dot(ray.d, ray.d);
    let b = 2.0 * dot(o, ray.d);
    let c = dot(o, o) - sphere.r * sphere.r;
    let d = b * b - 4.0 * a * c;
    let ret = {hit: false};

    if (d < 0.0) return ret;

    let t = (-b - Math.sqrt(d)) / (2.0 * a);

    if (t <= 0.0) return ret;

    ret.hit = true;
    ret.p = add(ray.o, mul(t, ray.d));
    ret.n = normalize(sub(ret.p, sphere));

    return ret;
}

function trace(ray, depth) {

    if (max_depth < depth) return {r: 0.0, g: 0.0, b: 0.0};
    let e = hit_sphere(ray, earth);
    if (e.hit) {
        let l_i = normalize(sub(sun, earth));
        let cos = Math.max(0.0, dot(e.n, l_i));
        let ret = {};
        ret.r = 0.0 * sun.l.r * cos;
        ret.g = 0.0 * sun.l.g * cos;
        ret.b = 1.0 * sun.l.b * cos;
        return ret;
    }
    let s = hit_sphere(ray, sun);
    if (s.hit) return {r: 1.0, g: 0, b: 0};

    return {r: 0.0, g: 0.0, b: 0.0};
}

function onDraw() {

    //sun.theta = Math.PI * (-rpp + 90.0) / 180.0;
    sun.phi = Math.PI * (2.0 * rpp + 90.0) / 180.0;

    sun.x = sun.d * Math.sin(sun.theta) * Math.cos(sun.phi);
    sun.y = sun.d * Math.sin(sun.theta) * Math.sin(sun.phi);
    sun.z = sun.d * Math.cos(sun.theta);

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");

    let img = context.createImageData(width, height);    
    let data = img.data;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let ray = {d: {}, o: {}};

            ray.d.x = (2.0 * (x /*+ Math.random()*/) - width) / square;
            ray.d.y = (-2.0 * (y /*+ Math.random()*/) + height) / square;
            ray.d.z = -camera.f;
            ray.d = normalize(ray.d);
            ray.d = transform(ray.d, camera.u, camera.v, camera.w);
            ray.d = normalize(ray.d);
            ray.o = camera.from;

            let l_o = trace(ray, 1);

            let i = y * (width * 4) + x * 4;
            let r = data[i + 0];
            let g = data[i + 1];
            let b = data[i + 2];

            /*r = (rpp * r + l_o.r) / (rpp + 1.0);
            g = (rpp * g + l_o.g) / (rpp + 1.0);
            b = (rpp * b + l_o.b) / (rpp + 1.0);*/

            r = 256.0 * l_o.r;
            g = 256.0 * l_o.g;
            b = 256.0 * l_o.b;

            data[i + 0] = r;
            data[i + 1] = g;
            data[i + 2] = b;
            data[i + 3] = 255;
        }
    }

    rpp++;

    context.putImageData(img, 0, 0);

    requestAnimationFrame(onDraw);   
}

function init() {

    sun.l.r = 1.0; //plancks_law(l_r * 1.0e-9, sun.T);
    sun.l.g = 1.0; //plancks_law(l_g * 1.0e-9, sun.T);
    sun.l.b = 1.0; //plancks_law(l_b * 1.0e-9, sun.T);

    camera.f = 1.0 / Math.tan(Math.PI * 0.5 * camera.fov / 180.0);

    camera.v = normalize(camera.up);
    camera.w = normalize(sub(camera.from, camera.to));
    camera.u = normalize(cross(camera.v, camera.w));
    camera.v = normalize(cross(camera.w, camera.u));

    width = window.innerWidth;
    height = window.innerHeight;
    square = Math.min(width, height);

    if (!("ontouchstart" in window)) height -= 10;

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;

    let context = canvas.getContext("2d");

    img = context.createImageData(width, height);

    addEventListener("click", onDraw, false);

    requestAnimationFrame(onDraw);
}

init();
