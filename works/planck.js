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

function onDraw() {

    let width = window.innerWidth;
    let height = window.innerHeight;

    if (!("ontouchstart" in window)) height -= 10;

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;
        
    let context = canvas.getContext("2d");

    const lambda_min = 1;
    const lambda_max = 2000;
    const l_max = 20612853101415.25;
    const T = [3500, 4000, 4500, 5000, 5500];

    for (let i = 0; i < T.length; i++) {
        const l_b = black_body_radiation(lambda_min, lambda_max, T[i]);

        context.beginPath();
        context.moveTo(0, height);
        for (let l = lambda_min; l <= lambda_max; l++) {
            let x = width * (l - lambda_min) / (lambda_max - lambda_min);
            let y = height * l_b[l] / l_max; 

            context.lineTo(x, height - y);
        }
        context.stroke();
    }

}

onDraw();
