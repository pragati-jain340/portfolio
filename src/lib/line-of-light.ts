/**
 * The intro's exit: a line of light runs out from the middle of the screen, then the
 * film parts along it, up and down, to show the site behind.
 */
export const LIGHT_DURATION = 1700;
/** How far through (0 to 1) the gap is wide enough for the site's own entrance to start. */
export const LIGHT_REVEAL = 0.32;

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

const FRAGMENT = `
precision highp float;
uniform vec2 res, film;   // canvas and film size
uniform vec4 box;         // where the film sits on the canvas
uniform float t, sec, dpr;
uniform sampler2D tex;
const vec3 BASE = vec3(.047, .047, .067), PALE = vec3(.66, .71, .97), WHITE = vec3(.95, .96, 1.);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float glide(float x) { return .5 - .5 * cos(3.14159 * clamp(x, 0., 1.)); }

// The film exactly as the page shows it: object-fit cover, with soft edges where it is letterboxed.
vec3 picture(vec2 px) {
  vec2 q = (px - box.xy) / box.zw;
  float s = max(box.z / film.x, box.w / film.y);
  vec2 uv = (q - .5) * box.zw / (film * s) + .5;
  vec2 fills = step(res - 2., box.zw);
  vec2 soft = smoothstep(vec2(0.), vec2(.07), q) * smoothstep(vec2(0.), vec2(.07), 1. - q);
  vec2 hard = step(vec2(0.), q) * step(q, vec2(1.));
  vec2 e = mix(soft, hard, fills);
  return mix(BASE, texture2D(tex, clamp(uv, 0., 1.)).rgb, e.x * e.y);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), c = res * .5, v = px - c;
  float x = v.x / c.x, y = v.y / res.y;
  // The gap starts while the line is still running out, so the motion never pauses.
  float reach = (1. - pow(1. - clamp(t / .42, 0., 1.), 3.)) * 1.15, open = glide((t - .16) / .84);
  // Opens fastest in the middle, like an eye, and flattens out as it reaches the edges.
  float gap = open * (.56 + .42 * (1. - x * x) * (1. - open));
  y += .012 * sin(x * 2.6) * (1. - open);
  float edge = abs(y) - gap;
  float cover = open <= 0. ? 1. : smoothstep(-.001, .002, edge);
  vec3 col = picture(px - vec2(0., sign(y) * gap * res.y * .55));

  float drawn = smoothstep(reach, reach - .12, abs(x)) * step(.001, t) * (1. - smoothstep(.85, 1., t));
  float line = exp(-pow(edge * res.y / (1.8 * dpr), 2.)), glow = exp(-abs(edge) / .022) * .55;
  float tip = exp(-length(vec2((abs(x) - reach) * c.x, y * res.y)) / (26. * dpr)) * smoothstep(0., .04, t) * (1. - smoothstep(.2, .36, t));
  vec2 g = vec2(v.x, (y - sign(y) * gap) * res.y) / (8. * dpr);
  float h = hash(floor(g));
  float spark = smoothstep(.35, .05, length(fract(g) - .5)) * step(.86, h) * exp(-abs(edge) / .045) * (.5 + .5 * sin(sec * 10. + h * 50.));

  vec3 light = WHITE * (line * drawn + tip) + PALE * (glow + spark * 1.2) * drawn;
  float la = clamp((line + glow * .7 + spark) * drawn + tip, 0., 1.);
  gl_FragColor = vec4(min(col * cover * (1. - la * .3) + light, vec3(1.)), max(cover, la));
}`;

export type LineOfLight = (progress: number, seconds: number, film: HTMLVideoElement | HTMLImageElement | null) => void;

/** Returns a function that draws one frame, or null when the device cannot run it. */
export function createLineOfLight(canvas: HTMLCanvasElement): LineOfLight | null {
  const gl = canvas.getContext("webgl", { antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // The intro's background colour, in case no film frame is ready.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([12, 12, 17, 255]));

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { res: at("res"), film: at("film"), box: at("box"), t: at("t"), sec: at("sec"), dpr: at("dpr") };

  let uploaded: number | null = null;
  return (progress, seconds, film) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const isVideo = film instanceof HTMLVideoElement;
    // Sending a frame to the GPU is the costly part, so skip it once the film has stopped.
    const moment = isVideo ? film.currentTime : -1;
    if (film && moment !== uploaded && (isVideo ? film.readyState >= 2 : film.complete && film.naturalWidth > 0)) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, film);
      uploaded = moment;
    }
    const box = film?.getBoundingClientRect();
    gl.uniform2f(u.res, width, height);
    gl.uniform4f(u.box, (box?.x ?? 0) * dpr, (box?.y ?? 0) * dpr, (box?.width || 1) * dpr, (box?.height || 1) * dpr);
    gl.uniform2f(u.film, (isVideo ? film.videoWidth : film?.naturalWidth) || 16, (isVideo ? film.videoHeight : film?.naturalHeight) || 9);
    gl.uniform1f(u.t, progress);
    gl.uniform1f(u.sec, seconds);
    gl.uniform1f(u.dpr, dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
