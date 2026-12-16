function onDraw() {

    let text = [];
    
    let touch = "ontouchstart" in window;
    let width = window.innerWidth;
    let height = window.innerHeight;

    if (!touch) height -= 10;

    text[0] = "Touch Device: " + touch;
    text[1] = "Width: " + width + "px";
    text[2] = "Height: " + height + "px";

    let canvas = document.getElementById("canvas");

    canvas.width = width;
    canvas.height = height;
    
    let context = canvas.getContext("2d");

    context.font = 0.05 * width + "px sans-serif";
    context.textBaseline = "top";

    //text[3] = "WebGL: " + canvas.getContext("webgl");

    for (let i = 0; i < text.length; i++) {
        let y = i * (0.06 * width);
        context.fillText(text[i], 0.01 * width, y);        
    }

}

onDraw();