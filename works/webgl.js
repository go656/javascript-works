function onDraw() {

  let width = window.innerWidth;
  let height = window.innerHeight;

  if (!("ontouchstart" in window)) height -= 10;

  let canvas = document.getElementById("canvas");

  canvas.width = width;
  canvas.height = height;

  let gl = canvas.getContext("webgl");

  const vertices = [-1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0];
  const vertex_buffer = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, vertex_buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const vertCode =
  "attribute vec2 coordinates;" + 
  "void main(void) {" +
  " gl_Position = vec4(coordinates,0.0, 1.0);" +
  "}";

  let vertShader = gl.createShader(gl.VERTEX_SHADER);

  gl.shaderSource(vertShader, vertCode);
  gl.compileShader(vertShader);

  const fragCode =
  "void main(void) {" +
  " gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);" +
  "}";

  let fragShader = gl.createShader(gl.FRAGMENT_SHADER);

  gl.shaderSource(fragShader, fragCode);
  gl.compileShader(fragShader);

  let shaderProgram = gl.createProgram();

  gl.attachShader(shaderProgram, vertShader); 
  gl.attachShader(shaderProgram, fragShader);
  gl.linkProgram(shaderProgram);
  gl.useProgram(shaderProgram);

  let coord = gl.getAttribLocation(shaderProgram, "coordinates");

  gl.bindBuffer(gl.ARRAY_BUFFER, vertex_buffer);
  gl.vertexAttribPointer(coord, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(coord);
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.enable(gl.DEPTH_TEST); 
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.viewport(0, 0, width, height);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

onDraw();
