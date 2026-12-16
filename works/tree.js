let sky = {l: {r: 0.5, g: 0.5, b: 1.0}};

let earth = {
    l: {r: 0.0, g: 1.0, b: 0.0},
    r: 6.3781e6
};

let tree = {
    l: {r: 159 / 255.0, g: 89 / 255.0, b: 39 / 255.0},
    n_branch: 20
};

let cam = {
    from: {x: 0.0, y: -3.0, z: 1.0},
    to: {x: 0.0, y: 0.0, z: 1.0},
    up: {x: 0.0, y: 0.0, z: 1.0},
    fov: 60.0, max_depth: 10
};

function mul_rgb(a, b) {
    return {r: a.r * b.r, g: a.g * b.g, b: a.b * b.b};    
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

function orthogonal(r, theta, phi) {
    let ret = {};

    ret.x = r * Math.sin(theta) * Math.cos(phi);
    ret.y = r * Math.sin(theta) * Math.sin(phi);
    ret.z = r * Math.cos(theta);
    
    return ret;
}

function local(d, u, v, w) {
    let ret = {};

    ret.x = dot(d, u);
    ret.y = dot(d, v);
    ret.z = dot(d, w);

    return ret;
}

function world(d, u, v, w) {
    let x = mul(d.x, u);
    let y = mul(d.y, v);
    let z = mul(d.z, w);

    return add(add(x, y), z);
}

function reflect(v, n) {
    return sub(mul(2.0 * dot(v, n), n), v); 
}

function random_d() {
    let theta = Math.acos(Math.sqrt(Math.random()));
    let phi = 2.0 * Math.PI * Math.random();
    let ret = {};

    ret.x = Math.sin(theta) * Math.cos(phi);
    ret.y = Math.sin(theta) * Math.sin(phi);
    ret.z = Math.cos(theta);

    return ret;
}

function hit_sphere(ray, sphere) {
    let o = sub(ray.o, sphere.o);
    let a = dot(ray.d, ray.d);
    let b = 2.0 * dot(o, ray.d);
    let c = dot(o, o) - sphere.r * sphere.r;
    let d = b * b - 4.0 * a * c;
    let ret = {hit: false};

    if (d < 0.0) return ret;

    let t = (-b - Math.sqrt(d)) / (2.0 * a);

    if (t <= 0.0) t = (-b + Math.sqrt(d)) / (2.0 * a);
    if (t <= 0.0) return ret;

    ret.hit = true;
    ret.t = t;
    ret.p = add(ray.o, mul(t, ray.d));
    ret.n = normalize(sub(ret.p, sphere.o));

    return ret;
}

function hit_cylinder(ray, cylinder) {
    const s = cylinder.s, e = cylinder.e;
    const h = cylinder.h, r = cylinder.r;
    const u = cylinder.u, v = cylinder.v, w = cylinder.w;
    const ray_o = local(sub(ray.o, s), u, v, w);
    const ray_d = local(ray.d, u, v, w);
    const a = ray_d.x * ray_d.x + ray_d.y * ray_d.y;
    const b = 2.0 * (ray_d.x * ray_o.x + ray_d.y * ray_o.y);
    const c = ray_o.x * ray_o.x + ray_o.y * ray_o.y - r * r;
    const d = b * b - 4.0 * a * c;
    let ret = {hit: false};

    if (d < 0.0) return ret;

    let t = (-b - Math.sqrt(d)) / (2.0 * a);

    if (0.0 < t) {
        let p = add(ray_o, mul(t, ray_d));
        if (0.0 <= p.z && p.z <= h) {
            ret.hit = true;
            ret.t = t;
            ret.p = add(world(p, u, v, w), s);
            let n = normalize({x: p.x / r, y: p.y / r, z: 0.0});
            ret.n = world(n, u, v, w);
            return ret;
        }
    }
    
    t = (-b + Math.sqrt(d)) / (2.0 * a);

    if (0.0 < t) {
        let p = add(ray_o, mul(t, ray_d));
        if (0.0 <= p.z && p.z <= h) {
            ret.hit = true;
            ret.t = t;
            ret.p = add(world(p, u, v, w), s);
            let n = normalize({x: p.x / r, y: p.y / r, z: 0.0});
            ret.n = world(n, u, v, w);
            return ret;
        }
    }

    return ret;
}

function hit_cone(ray, cone) {
    const s = cone.s, e = cone.e;
    const h = cone.h, sr = cone.sr, er = cone.er;
    const u = cone.u, v = cone.v, w = cone.w;
    const ray_o = local(sub(ray.o, s), u, v, w);
    const ray_d = local(ray.d, u, v, w);
    const dr = sr - er;
    const a = h * h * (ray_d.x * ray_d.x + ray_d.y * ray_d.y)
            - dr * dr * ray_d.z * ray_d.z;
    const b = 2.0 * (h * h * (ray_d.x * ray_o.x + ray_d.y * ray_o.y)
            + ray_d.z * (sr * h * dr - dr * dr * ray_o.z));
    const c = h * h * (ray_o.x * ray_o.x + ray_o.y * ray_o.y - sr * sr)
            + 2.0 * sr * h * dr * ray_o.z - dr * dr * ray_o.z * ray_o.z;
    const d = b * b - 4.0 * a * c;
    let ret = {hit: false};

    if (d < 0.0) return ret;

    let t = (-b - Math.sqrt(d)) / (2.0 * a);

    if (0.0 < t) {
        let p = add(ray_o, mul(t, ray_d));
        if (0.0 <= p.z && p.z <= h) {
            ret.hit = true;
            ret.t = t;
            ret.p = add(world(p, u, v, w), s);
            let n = normalize({x: p.x, y: p.y, z: 0.0});
            n.x = h * n.x; n.y = h * n.y; n.z = dr;
            n = normalize(n);
            ret.n = world(n, u, v, w);
            return ret;
        }
    }
    
    t = (-b + Math.sqrt(d)) / (2.0 * a);

    if (0.0 < t) {
        let p = add(ray_o, mul(t, ray_d));
        if (0.0 <= p.z && p.z <= h) {
            ret.hit = true;
            ret.t = t;
            ret.p = add(world(p, u, v, w), s);
            let n = normalize({x: p.x, y: p.y, z: 0.0});
            n.x = h * n.x; n.y = h * n.y; n.z = dr;
            n = normalize(n);
            ret.n = world(n, u, v, w);
            return ret;
        }
    }

    return ret;
}

function trace(ray, depth) {

    if (cam.max_depth < depth) return {r: 0.0, g: 0.0, b: 0.0};

    let nearest_branch = {t: Number.POSITIVE_INFINITY};

    queue = [];
    queue.push(tree.root);

    while(0 < queue.length) {
        let branch = queue.shift();
        let result = hit_cone(ray, branch);
        if (result.hit && result.t < nearest_branch.t) {
            nearest_branch = result;
        }
        if (branch.branch) {
            for (let i = 0; i < branch.branch.length; i++) {
                queue.push(branch.branch[i]);
            }
        }
    }

    if (nearest_branch.t < Number.POSITIVE_INFINITY) {
        let v = normalize(cross(nearest_branch.n, cam.u));
        let u = normalize(cross(v, nearest_branch.n));

        ray.d = world(random_d(), u, v, nearest_branch.n);
        ray.o = add(nearest_branch.p, mul(1.0e-9, nearest_branch.n));

        return mul_rgb(tree.l, trace(ray, depth + 1));
    }

    let result = hit_sphere(ray, earth);

    if (result.hit) {
        let v = normalize(cross(result.n, cam.u));
        let u = normalize(cross(v, result.n));

        ray.d = world(random_d(), u, v, result.n);
        ray.o = add(result.p, mul(1.0e-9, result.n));

        return mul_rgb(earth.l, trace(ray, depth + 1));
    }

    return sky.l;
}

function generate_ray(x, y) {
    let ray = {d: {}, o: {}};

    ray.d.x = (2.0 * (x + Math.random()) - cam.width) / cam.square;
    ray.d.y = (-2.0 * (y + Math.random()) + cam.height) / cam.square;
    ray.d.z = -cam.f;
    ray.d = normalize(ray.d);
    ray.d = world(ray.d, cam.u, cam.v, cam.w);
    ray.o = cam.from;

    return ray;
}

function onDraw() {

    for (let y = 0; y < cam.height; y++) {
        for (let x = 0; x < cam.width; x++) {
            let ray = generate_ray(x, y);
            let l = trace(ray, 1);
            let i = y * cam.width + x;

            cam.l[i].r = (cam.rpp * cam.l[i].r + l.r) / (cam.rpp + 1.0);
            cam.l[i].g = (cam.rpp * cam.l[i].g + l.g) / (cam.rpp + 1.0);
            cam.l[i].b = (cam.rpp * cam.l[i].b + l.b) / (cam.rpp + 1.0);
        }
    }

    cam.rpp++;

    let canvas = document.getElementById("canvas");
    let context = canvas.getContext("2d");
    let rgb = context.createImageData(cam.width, cam.height);

    for (let y = 0; y < cam.height; y++) {
        for (let x = 0; x < cam.width; x++) {
            let i = y * cam.width + x;
            let i4 = y * (cam.width * 4) + x * 4;

            rgb.data[i4 + 0] = 255.0 * cam.l[i].r;
            rgb.data[i4 + 1] = 255.0 * cam.l[i].g;
            rgb.data[i4 + 2] = 255.0 * cam.l[i].b;
            rgb.data[i4 + 3] = 255.0;
        }
    }

    context.putImageData(rgb, 0, 0);

    requestAnimationFrame(onDraw);   
}

function onClick(event) {
    let x = event.clientX;
    let y = event.clientY;
    let ray = generate_ray(x, y);
    let l = trace(ray, 1);

    console.log("(r, g, b) = (" + l.r + ", " + l.g + ", " + l.b + ")");
}

function init() {

    earth.o = {x: 0.0, y: 0.0, z: -earth.r};

    let root = {};
    
    root.s = {x: 0.0, y: 0.0, z: 0.0};
    root.e = {x: 0.0, y: 0.0, z: 0.5};
    root.h = len(sub(root.e, root.s));
    root.sr = 0.1; root.er = 0.08;
    root.v = normalize(sub(cam.to, cam.from));
    root.w = normalize(sub(root.e, root.s));
    root.u = normalize(cross(root.v, root.w));
    root.v = normalize(cross(root.w, root.u));

    tree.root = root;

    queue = [];
    queue.push(root);

    let created = 1;

    while (created < tree.n_branch) {
        let parent = queue.shift();

        parent.branch = [];

        do {
            let child = {};
            let h = 0.8 * parent.h;
            let theta = 0.2 * Math.PI;
            let phi = Math.random() * 2.0 * Math.PI;
            let grow = orthogonal(h, theta, phi);
            let grow_w = world(grow, parent.u, parent.v, parent.w);
            child.s = sub(parent.e, mul(parent.er, parent.w));
            child.e = add(grow_w, child.s);
            child.h = h;
            child.sr = parent.er;
            child.er = 0.8 * child.sr;
            child.v = normalize(sub(cam.to, cam.from));
            child.w = normalize(sub(child.e, child.s));
            child.u = normalize(cross(child.v, child.w));
            child.v = normalize(cross(child.w, child.u));
            parent.branch.push(child);
            queue.push(child);
            created++;
        } while(created < tree.n_branch && Math.random() < 0.3);
    }

    cam.f = 1.0 / Math.tan(Math.PI * 0.5 * cam.fov / 180.0);
    cam.v = normalize(cam.up);
    cam.w = normalize(sub(cam.from, cam.to));
    cam.u = normalize(cross(cam.v, cam.w));
    cam.v = normalize(cross(cam.w, cam.u));
    cam.width = window.innerWidth;
    cam.height = window.innerHeight;
    if (!("ontouchstart" in window)) cam.height -= 10;
    cam.square = Math.min(cam.width, cam.height);
    cam.rpp = 0;
    cam.l = [];

    for (let y = 0; y < cam.height; y++) {
        for (let x = 0; x < cam.width; x++) {
            let i = y * cam.width + x;
            cam.l[i] = {r: 0.0, g: 0.0, b: 0.0};
        }
    }

    let canvas = document.getElementById("canvas");

    canvas.width = cam.width;
    canvas.height = cam.height;

    if (!("ontouchstart" in window)) addEventListener("click", onClick);

    requestAnimationFrame(onDraw);
}

init();
