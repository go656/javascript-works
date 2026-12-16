const l = {r: 680, g: 550, b: 440};
const beta_r = 0.00000519673;
const beta_g = 0.0000121427;
const beta_b = 0.0000296453;
const h_atmosphere = 60000;
let sun = {T: 5772, l: {r: 1.0, g: 1.0, b: 1.0}};

function planck_law(l, T) {
    const h = 6.626070040e-34;
    const k = 1.38064852e-23;
    const c = 299792458;

    return (2.0*h*c*c)/(l*l*l*l*l)/(Math.exp((h*c)/(l*k*T))-1.0);
}

function beta(l) {
    const n = 1.00029;
    const N = 2.504e25;
    return 8.0*Math.PI*Math.PI*Math.PI*(n*n-1.0)*(n*n-1.0)/3.0/N/(l*l*l*l);    
}

function gamma(t) {
    return 3.0/16.0/Math.PI*(1.0+Math.cos(t)*Math.cos(t));
}

function rho(h) {
    const H = 8500;
    return Math.exp(-h/H);
}

function schlick(cos, k) {
    return (1.0-k*k)/(4.0*Math.PI*(1.0-k*cos)*(1.0-k*cos));
}

function onDraw() {

    sun.l.r = planck_law(1.0e-9*l.r, sun.T);
    sun.l.g = planck_law(1.0e-9*l.g, sun.T);
    sun.l.b = planck_law(1.0e-9*l.b, sun.T);

    console.log(sun.l.r);
    console.log(sun.l.g);
    console.log(sun.l.b);

    console.log(beta(1.0e-9*l.r));
    console.log(beta(1.0e-9*l.g));
    console.log(beta(1.0e-9*l.b));

    console.log(rho(0.0));
    console.log(rho(h_atmosphere));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let square = Math.min(width, height);

    if (!("ontouchstart" in window)) height -= 10;

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;

    let context = canvas.getContext("2d");

    context.scale(1.0, -1.0);
    context.translate(0.5 * width, -0.5 * height);

    context.beginPath();
    const s = 1.0e5;
    //const k = 0.9;
    let theta = 0.0;
    //let r = 0.5 * square * s * schlick(Math.cos(theta), k);
    let r = 0.5 * square * s * beta_b * gamma(theta);
    let x = r * Math.cos(theta);
    let y = r * Math.sin(theta);

    context.moveTo(x, y);
    while (theta <= 2.0 * Math.PI) {
        theta += 0.01;
        //r = 0.5 * square * s * schlick(Math.cos(theta), k);
        r = 0.5 * square * s * beta_b * gamma(theta);
        x = r * Math.cos(theta);
        y = r * Math.sin(theta);
        context.lineTo(x, y);
    }
    context.stroke();

}

onDraw();
