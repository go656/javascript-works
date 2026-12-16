function onDraw() {

    //const url = "lin2012xyz2e_1_7sf.csv";
    const url = "ciexyz31_1.csv";
    let lambda_min, lambda_max;
    const xyz_max = 2.0;
    let xyz = [];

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
            
            xyz[vals[0]] = {x: x, y: y, z: z};
        }
        lambda_min = lines[0].split(",")[0];
        lambda_max = lines[lines.length - 1].split(",")[0];
    }
    xhr.send();

    let width = window.innerWidth;
    let height = window.innerHeight;

    if (!("ontouchstart" in window)) height -= 10;

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;
        
    let context = canvas.getContext("2d");

    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * xyz[l].x / xyz_max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * xyz[l].y / xyz_max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();

    context.beginPath();
    context.moveTo(0, height);
    for (let l = lambda_min; l <= lambda_max; l++) {
        let x = width * (l - lambda_min) / (lambda_max - lambda_min);
        let y = height * xyz[l].z / xyz_max; 
    
        context.lineTo(x, height - y);
    }
    context.stroke();
}

onDraw();
