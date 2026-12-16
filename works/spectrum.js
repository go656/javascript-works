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

    //const url = "lin2012xyz2e_1_7sf.csv";
    const url = "ciexyz31_1.csv";
    let f_xyz = [];
    let lambda_min, lambda_max;

    let xhr = new XMLHttpRequest();
    xhr.open("GET", url, false);
    xhr.onreadystatechange = function() {
        let csv = xhr.responseText;
        let lines = csv.split("\n");
        for (let i = 0; i < lines.length; i++) {
            const vals = lines[i].split(",");
            const x = parseFloat(vals[1]);
            const y = parseFloat(vals[2]);
            const z = parseFloat(vals[3]);
            
            f_xyz[vals[0]] = {x: x, y: y, z: z};
        }
        lambda_min = lines[0].split(",")[0];
        lambda_max = lines[lines.length - 1].split(",")[0];
    }
    xhr.send();

    f_xyz.max = 2.0;

    const T = 5772;
    let l_b = black_body_radiation(lambda_min, lambda_max, T);

    l_b.max = 0.0;
    
    for (let i = lambda_min; i <= lambda_max; i++) {
        l_b.max = Math.max(l_b.max, l_b[i]);
    }

    let XYZ = [];

    for (let i = lambda_min; i <= lambda_max; i++) {
        XYZ[i] = {};
        XYZ[i].X = l_b[i] * f_xyz[i].x;
        XYZ[i].Y = l_b[i] * f_xyz[i].y;
        XYZ[i].Z = l_b[i] * f_xyz[i].z;
    }

    XYZ.max = 0.0;

    for (let i = lambda_min; i <= lambda_max; i++) {
        if (XYZ.max < XYZ[i].X) XYZ.max = XYZ[i].X;
        if (XYZ.max < XYZ[i].Y) XYZ.max = XYZ[i].Y;
        if (XYZ.max < XYZ[i].Z) XYZ.max = XYZ[i].Z;
    }

    /*let rgb = {};

    rgb.r =  3.240479 * XYZ.X - 1.537150 * XYZ.Y - 0.498535 * XYZ.Z;
    rgb.g = -0.969256 * XYZ.X + 1.875991 * XYZ.Y + 0.041556 * XYZ.Z;
    rgb.b =  0.055648 * XYZ.X - 0.204043 * XYZ.Y + 1.057311 * XYZ.Z;*/
   
    let width = window.innerWidth;
    let height = window.innerHeight;

    if (!("ontouchstart" in window)) height -= 10;

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;
        
    let context = canvas.getContext("2d");

    context.strokeStyle = "rgb(128, 0, 0)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * f_xyz[l].x / f_xyz.max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(0, 128, 0)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * f_xyz[l].y / f_xyz.max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(0, 0, 128)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * f_xyz[l].z / f_xyz.max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(0, 0, 0)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * l_b[l] / l_b.max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(255, 0, 0)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * XYZ[l].X / XYZ.max;
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(0, 255, 0)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * XYZ[l].Y / XYZ.max;
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.strokeStyle = "rgb(0, 0, 255)";
    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * XYZ[l].Z / XYZ.max;
    
        context.lineTo(x, height - y);
    }
    context.stroke();
}

onDraw();
