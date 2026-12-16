const spheres = [
    {o: {x: 0.0, y: 0.0, z: 1.0}, r: 1.0},
    {o: {x: 0.0, y: 0.0, z: -100.0}, r: 100.0}
]
let camera = {
    from: {x: 0.0, y: -3.0, z: 1.0},
    to: {x: 0.0, y: 0.0, z: 1.0},
    up: {x: 0.0, y: 0.0, z: 1.0},
    u: {x: 0.0, y: 0.0, z: 0.0},
    v: {x: 0.0, y: 0.0, z: 0.0},
    w: {x: 0.0, y: 0.0, z: 0.0}
};
let img = {};
let rpp = 0; //rays per pixel
const max_depth = 10;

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

function trace(ray, depth) {

    if (max_depth < depth) return {r: 0, g: 0, b: 0};

    for (let i = 0; i < spheres.length; i++) {
        let sphere = spheres[i];
        let oo = sub(ray.o, sphere.o);
        let a = dot(ray.d, ray.d);
        let b = 2.0 * dot(oo, ray.d);
        let c = dot(oo, oo) - sphere.r * sphere.r;
        let d = b * b - 4.0 * a * c;

        if (d < 0.0) continue;

        let t = (-b - Math.sqrt(d)) / (2.0 * a);

        if (t <= 0.0) continue;

        let p = add(ray.o, mul(t, ray.d));
        let n = normalize(sub(p, sphere.o));

        let phi = 2.0 * Math.PI * Math.random();
        let theta = Math.acos(Math.sqrt(Math.random()));

        ray.d = toXYZ(theta, phi);

        let v = cross(n, camera.u);
        let u = cross(v, n);

        ray.d = transform(ray.d, u, v, n);
        ray.o = p;

        let l_o = trace(ray, depth + 1);

        l_o.r *= 0.9;
        l_o.g *= 0.9;
        l_o.b *= 0.9;

        return l_o;
    }

    return {r: 255, g: 255, b: 255};
}

function onDraw() {

    const width = img.width;
    const height = img.height;
    const square = Math.min(width, height);
    
    let data = img.data;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let ray = {d: {}, o: {}};

            ray.d.x = (2.0 * (x + Math.random()) - width) / square;
            ray.d.y = (-2.0 * (y + Math.random()) + height) / square;
            ray.d.z = -Math.sqrt(3.0);
            ray.d = normalize(ray.d);
            ray.d = transform(ray.d, camera.u, camera.v, camera.w);
            ray.d = normalize(ray.d);
            ray.o = camera.from;

            let l_o = trace(ray, 1);

            let i = y * (width * 4) + x * 4;
            let r = data[i + 0];
            let g = data[i + 1];
            let b = data[i + 2];

            r = (rpp * r + l_o.r) / (rpp + 1.0);
            g = (rpp * g + l_o.g) / (rpp + 1.0);
            b = (rpp * b + l_o.b) / (rpp + 1.0);

            data[i + 0] = r;
            data[i + 1] = g;
            data[i + 2] = b;
            data[i + 3] = 255;
        }
    }

    rpp++;

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");

    context.putImageData(img, 0, 0);

    requestAnimationFrame(onDraw);   
}

function init() {

    camera.v = normalize(camera.up);
    camera.w = normalize(sub(camera.from, camera.to));
    camera.u = normalize(cross(camera.v, camera.w));
    camera.v = normalize(cross(camera.w, camera.u));

    let width = window.innerWidth;
    let height = window.innerHeight;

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
