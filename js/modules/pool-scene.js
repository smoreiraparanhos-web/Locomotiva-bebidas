/* A mesa em 3D: um raio de luz calculado para cada ponto da tela, em WebGL puro.
   Tudo aqui é forma matemática (plano, esfera, caixa, cone): não há modelo nem textura para baixar.
   Eixos: x ao longo da mesa, z na largura, y para cima. Unidade igual à de pool-physics.js. */
const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';

const FRAGMENT = `
precision highp float;
#define BALLS 7
uniform vec2 size;
uniform vec3 eye, right, up, ahead;
uniform vec2 lens;           // zoom e deslocamento vertical do quadro
uniform float shift;         // deslocamento horizontal
uniform float samples;
uniform vec4 ball[BALLS];    // xyz e 1 se está na mesa
uniform vec4 spin[BALLS];    // quaternion: a bola rola de verdade
uniform vec3 paint[BALLS];
uniform vec4 aim;            // direção (x, z), alcance e força; alcance 0 = sem mira
uniform vec2 pocket[6];
uniform sampler2D digits;

const vec2 TABLE = vec2(200., 100.);
const float R = 4.4;
const float RAIL = 11.;
const float TOP = 4.2;
const vec3 LAMP = vec3(100., 92., 50.);
const vec2 SHADE = vec2(46., 17.);
const vec3 WARM = vec3(1., .74, .42);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }

vec3 wood(vec2 p) {
  float bend = fbm(p * vec2(.035, .16));
  float grain = fbm(vec2(p.x * .1, p.y * 2.6) + bend * 4.);
  float ring = .5 + .5 * sin((p.y * .9 + bend * 9.) * 2.4);
  vec3 c = mix(vec3(.105, .036, .014), vec3(.36, .14, .052), grain * .75 + ring * .25);
  return c * (.72 + .5 * noise(p * vec2(.6, 14.)));
}

vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

float hitSphere(vec3 o, vec3 d, vec3 c, float r) {
  vec3 m = o - c; float b = dot(m, d), k = dot(m, m) - r * r, h = b * b - k;
  if (h < 0.) return -1.;
  return -b - sqrt(h);
}

/* Quanto da luminária chega ao ponto, descontando a sombra macia de cada bola. */
float lit(vec3 p, vec3 n) {
  vec3 toLamp = LAMP - p;
  vec2 over = max(abs(toLamp.xz) - SHADE, 0.) * sign(toLamp.xz);
  vec3 l = vec3(over.x, toLamp.y, over.y);
  float dist = length(l); l /= dist;
  float light = max(dot(n, l) * .85 + .15, 0.) * pow(max(l.y, 0.), 4.) * 9400. / (dist * dist + 1500.);
  vec3 s = normalize(toLamp);
  for (int i = 0; i < BALLS; i++) {
    if (ball[i].w < .5) continue;
    vec3 m = p - ball[i].xyz;
    if (dot(m, m) < R * R * 1.01) continue;
    float b = dot(m, s), h = b * b - dot(m, m) + R * R;
    float reach = -b;
    if (reach > 0.) light *= smoothstep(0., 1., .5 - .5 * clamp(h * 2.2 / (reach * R * .9 + 6.), -1., 1.));
    vec3 c = -m; float d2 = dot(c, c);
    light *= 1. - .75 * max(dot(n, c) / sqrt(d2), 0.) * R * R / d2;
  }
  return light;
}

float pocketAt(vec2 p) { float d = 1e3; for (int i = 0; i < 6; i++) d = min(d, length(p - pocket[i])); return d; }

vec3 felt(vec2 p, vec3 view) {
  float hole = pocketAt(p);
  vec3 c = vec3(.01, .098, .056);
  c *= .78 + .3 * noise(p * 5.5) + .22 * noise(p * vec2(17., 13.));
  c *= .86 + .28 * fbm(p * .045);                                       // pano gasto pelo uso
  c = mix(c, vec3(.42, .46, .4), .07 * smoothstep(.66, .9, fbm(p * .1 + 3.))); // marca de giz
  if (abs(p.x - 48.) < .22) c = mix(c, vec3(.7), .22);
  if (length(p - vec2(128., 50.)) < .8) c *= .3;
  if (aim.z > 0.) {
    vec2 q = p - ball[0].xz; float along = dot(q, aim.xy), side = abs(dot(q, vec2(-aim.y, aim.x)));
    float line = smoothstep(.5, .15, side) * step(R * 1.5, along) * step(along, aim.z - R) * step(fract(along / 5.), .55);
    float ghost = smoothstep(.55, .15, abs(length(q - aim.xy * aim.z) - R));
    c = mix(c, vec3(.95, .9, .75), .55 * max(line, ghost));
  }
  c += vec3(.05, .16, .1) * .16 * pow(1. - max(view.y, 0.), 4.);
  float edge = min(min(p.x, TABLE.x - p.x), min(p.y, TABLE.y - p.y));
  c *= .55 + .45 * smoothstep(0., 7., edge);                              // sombra da tabela
  return mix(vec3(.002), c, smoothstep(R * 1.36, R * 1.46, hole));
}

vec3 room(vec3 d) {
  vec2 a = abs(d.xz * (LAMP.y / max(d.y, .02)));
  float wall = exp(-abs(d.y) * 5.);
  return vec3(.03, .014, .007) * wall + vec3(.035, .008, .07) * wall * smoothstep(-.2, .9, -d.z);
}

/* O que um raio refletido enxerga: luminária, pano, borda e as outras bolas em cor simples. */
vec3 mirror(vec3 o, vec3 d, int self) {
  vec3 c = room(d);
  if (d.y > .02) {
    vec3 h = o + d * ((LAMP.y - o.y) / d.y);
    vec2 a = abs(h.xz - LAMP.xz) - SHADE;
    float inside = smoothstep(2.5, -1., max(a.x, a.y));
    // Madeira envernizada espalha o brilho; resina de bola devolve a luminária nítida.
    c += self < 0 ? WARM * .9 * smoothstep(34., -30., max(a.x, a.y)) : WARM * vec3(1., 1.1, 1.25) * 9. * inside;
    c += WARM * .25 * exp(-max(max(a.x, a.y), 0.) * .07);
  } else {
    vec3 h = o - d * (o.y / d.y);
    vec2 q = clamp(h.xz, vec2(0.), TABLE);
    c = length(h.xz - q) < .01 ? vec3(.012, .125, .07) * lit(vec3(h.x, .01, h.z), vec3(0., 1., 0.)) * WARM : wood(h.xz) * .35;
  }
  float near = 1e4;
  for (int i = 0; i < BALLS; i++) {
    if (i == self || ball[i].w < .5) continue;
    float t = hitSphere(o, d, ball[i].xyz, R);
    if (t > 0. && t < near) { near = t; vec3 n = (o + d * t - ball[i].xyz) / R; c = paint[i] * WARM * (.12 + 1.3 * max(n.y, 0.)); }
  }
  return c;
}

vec3 shadeBall(int id, vec4 b, vec4 q, vec3 col, vec3 p, vec3 d) {
  vec3 n = (p - b.xyz) / R;
  vec3 m = turn(vec4(-q.xyz, q.w), n);
  if (id > 0) {
    float face = abs(m.y);
    float disc = smoothstep(.862, .872, face);
    col = mix(col, vec3(.82, .74, .56), disc);
    vec2 uv = vec2(m.x * sign(m.y), m.z) / .5;
    if (face > .85) {
      float ink = texture2D(digits, vec2((float(id - 1) + .5 + uv.x * .46) / 6., .5 - uv.y * .46)).a;
      col = mix(col, vec3(.02), ink * step(max(abs(uv.x), abs(uv.y)), 1.));
    }
  } else col *= .94 + .1 * fbm(m.xz * 5.);
  vec3 c = col * (lit(p + n * .02, n) * WARM + vec3(.012, .01, .016));
  c += col * vec3(.01, .07, .04) * max(-n.y, 0.) * 1.4;                     // rebatida do pano
  float fresnel = .06 + .94 * pow(1. - max(dot(n, -d), 0.), 5.);
  return c + mirror(p + n * .02, reflect(d, n), id) * fresnel;
}

/* Taco: cone fino atrás da bola branca. */
float cue(vec3 o, vec3 d, out float along, out vec3 n) {
  vec3 axis = normalize(vec3(-aim.x, .13, -aim.y));
  vec3 a = ball[0].xyz + axis * (R * 1.5 + aim.w * 24.) + vec3(0., .6, 0.);
  vec3 m = o - a; float dd = dot(d, axis), mm = dot(m, axis);
  float k = 1. - dd * dd, t0 = (dd * mm - dot(m, d)) / k;
  along = mm + t0 * dd; along = clamp(along, 0., 150.);
  float r = mix(.75, 1.75, along / 150.);
  vec3 u = m - axis * mm, v = d - axis * dd;
  float A = dot(v, v), B = dot(u, v), C = dot(u, u) - r * r, h = B * B - A * C;
  if (h < 0.) return -1.;
  float t = (-B - sqrt(h)) / A; along = mm + t * dd;
  if (t < 0. || along < 0. || along > 150.) return -1.;
  n = normalize(u + v * t); return t;
}

vec3 trace(vec3 o, vec3 d) {
  float t = 1e5; vec3 c = vec3(0.);

  // Parede do fundo: tábua escura, com a luz roxa do salão de um lado.
  float tw = (330. - o.x) / d.x;
  if (tw > 0.) {
    vec3 p = o + d * tw; t = tw;
    float plank = p.z / 17.;
    vec3 w = wood(vec2(p.y * .4 + floor(plank) * 47., p.z * .42 + floor(plank) * 31.)) * (.75 + .4 * hash(vec2(floor(plank), 3.))) * (.25 + .75 * smoothstep(0., .07, abs(fract(plank) - .5) * -2. + 1.));
    float glow = exp(-pow(length((p.yz - vec2(28., 50.)) / vec2(75., 150.)), 2.));
    c = w * (WARM * .3 * glow + vec3(.13, .035, .3) * .55 * exp(-pow((p.z + 130.) / 120., 2.)) + .012) * smoothstep(-66., -8., p.y);
  }
  // Chão.
  if (d.y < 0.) { float tf = (-62. - o.y) / d.y; if (tf < t) { t = tf; vec3 p = o + d * tf; c = wood(p.xz * .4) * WARM * .05 * exp(-length(p.xz - vec2(100., 50.)) * .006); } }

  // Borda de madeira: plano de cima e laterais de fora.
  vec2 lo = vec2(-RAIL), hi = TABLE + RAIL;
  for (int s = 0; s < 3; s++) {
    float ts; vec3 n;
    if (s == 0) { ts = (TOP - o.y) / d.y; n = vec3(0., 1., 0.); }
    else if (s == 1) { ts = ((d.x > 0. ? lo.x : hi.x) - o.x) / d.x; n = vec3(-sign(d.x), 0., 0.); }
    else { ts = ((d.z > 0. ? lo.y : hi.y) - o.z) / d.z; n = vec3(0., 0., -sign(d.z)); }
    if (ts < 0. || ts > t) continue;
    vec3 p = o + d * ts;
    bool outer = p.x > lo.x - .01 && p.x < hi.x + .01 && p.z > lo.y - .01 && p.z < hi.y + .01;
    if (!outer) continue;
    vec2 in2 = min(p.xz, TABLE - p.xz);
    float inner = min(in2.x, in2.y);
    float hole = pocketAt(p.xz);
    if (s == 0) {
      if (inner > 0. || hole < R * 1.72) continue;
      bool lengthwise = in2.y < in2.x;
      vec2 g = lengthwise ? p.xz : p.zx;
      vec3 w = wood(g + 40.);
      if (inner > -2.6) w = vec3(.01, .1, .056) * (.8 + .4 * noise(p.xz * 6.));    // tabela forrada
      else {
        // Marcas de madrepérola, a cada oitavo da mesa.
        float step8 = 25.; vec2 k = vec2(fract(g.x / step8 + .5) - .5, 0.) * step8;
        if (length(vec2(k.x, (inner + 6.8) * 1.)) < .85) w = vec3(.75, .68, .5);
      }
      float ring = smoothstep(R * 2.02, R * 1.96, hole);
      w = mix(w, vec3(.022, .016, .012), ring);                                // couro das caçapas
      vec3 e = lit(p, n) * WARM + .01;
      float f = .04 + .5 * pow(1. - max(-d.y, 0.), 5.);
      float gloss = inner > -2.6 ? 0. : 1.;
      vec3 bump = normalize(n + .05 * (vec3(noise(g * vec2(.5, 6.)), 0., noise(g * vec2(.5, 6.) + 9.)) - .5) * vec3(1., 0., 1.));
      c = w * e + gloss * mirror(p + n * .02, reflect(d, bump), -1) * f * .22;
      t = ts;
    } else if (p.y < TOP && p.y > -26.) {
      vec3 w = wood(vec2(s == 1 ? p.z : p.x, p.y) + 90.);
      float bead = smoothstep(.5, 0., abs(p.y + 3.)) + smoothstep(.5, 0., abs(p.y + 21.));
      c = w * WARM * (.1 + .16 * smoothstep(-26., 6., p.y)) * (1. - .6 * bead);
      c += WARM * .05 * smoothstep(TOP - .9, TOP, p.y);
      t = ts;
    }
  }
  // Pano, visto por dentro da borda; a face interna da tabela esconde o que fica atrás dela.
  float tp = -o.y / d.y;
  if (tp > 0.) {
    vec3 p = o + d * tp; vec3 rim = o + d * ((TOP - o.y) / d.y);
    bool open = rim.x > 0. && rim.x < TABLE.x && rim.z > 0. && rim.z < TABLE.y || pocketAt(rim.xz) < R * 1.72;
    if (open && tp < t + 1e3) {
      vec2 q = clamp(p.xz, vec2(0.), TABLE);
      if (distance(q, p.xz) < .001) { c = felt(p.xz, -d) * (lit(p, vec3(0., 1., 0.)) * WARM + .008); t = tp; }
      else if (pocketAt(rim.xz) > R * 1.72) {
        // Face da tabela.
        float depth = clamp(distance(q, p.xz) / 6., 0., 1.);
        c = vec3(.008, .08, .045) * WARM * (.3 + .8 * depth) * lit(vec3(q.x, 2., q.y), vec3(0., 1., 0.)); t = tp;
      } else { c = vec3(.002); t = tp; }
    }
  }
  for (int i = 0; i < BALLS; i++) {
    if (ball[i].w < .5) continue;
    float tb = hitSphere(o, d, ball[i].xyz, R);
    if (tb > 0. && tb < t) { t = tb; c = shadeBall(i, ball[i], spin[i], paint[i], o + d * tb, d); }
  }
  if (aim.z > 0.) {
    float along; vec3 n; float tc = cue(o, d, along, n);
    if (tc > 0. && tc < t) {
      vec3 p = o + d * tc;
      vec3 w = along < 1. ? vec3(.04, .16, .3) : along < 4. ? vec3(.8, .74, .6)
        : along < 82. ? vec3(.62, .38, .16) * (.8 + .35 * noise(vec2(along * .3, n.y * 7.)))
        : along < 84. ? vec3(.6, .42, .14) : vec3(.12, .02, .015);
      c = w * (lit(p, n) * WARM + .015) + mirror(p + n * .05, reflect(d, n), -1) * .05;
      t = tc;
    }
  }
  // Fumaça e pó no facho da luminária.
  float haze = 0.;
  for (int i = 0; i < 5; i++) {
    float s = min(t, 420.) * (float(i) + .5) / 5.; vec3 p = o + d * s;
    float h = clamp((LAMP.y - p.y) / LAMP.y, 0., 1.);
    vec2 a = abs(p.xz - LAMP.xz) - SHADE - 58. * h;
    haze += smoothstep(26., -26., max(a.x, a.y)) * step(p.y, LAMP.y) * (.55 + .8 * fbm(p.xz * .03 + p.y * .04));
  }
  return c + WARM * haze * .0042;
}

void main() {
  vec3 total = vec3(0.);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= samples) break;
    vec2 jitter = samples < 2. ? vec2(0.) : vec2(i == 0 || i == 3 ? -.25 : .25, i < 2 ? -.25 : .25) + vec2(.06, -.06);
    vec2 uv = (gl_FragCoord.xy + jitter - .5 * size) / size.y;
    vec3 d = normalize(ahead * lens.x + right * (uv.x - shift) + up * (uv.y - lens.y));
    vec3 c = max(trace(eye, d), 0.);
    total += c / (c + .82) * 1.42;                                             // brilho comprimido, como filme
  }
  vec3 c = pow(total / samples, vec3(1. / 2.2));
  c = mix(c, c * c * (3. - 2. * c), .55);
  vec2 v = gl_FragCoord.xy / size - .5;
  c *= 1. - .55 * dot(v, v);
  c += (hash(gl_FragCoord.xy * .731) - .5) * .028;
  gl_FragColor = vec4(c, 1.);
}`;

const PAINT = [[0.86, 0.8, 0.66], [0.85, 0.47, 0.03], [0.5, 0.02, 0.015], [0.02, 0.07, 0.32], [0.62, 0.15, 0.02], [0.02, 0.17, 0.07], [0.015, 0.013, 0.012]];
export const NUMBERS = [1, 2, 3, 5, 6, 8];

const sub = (a, b) => a.map((value, i) => value - b[i]);
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const size = Math.hypot(...a); return a.map((value) => value / size); };

function drawDigits() {
  const sheet = document.createElement('canvas');
  sheet.width = 768; sheet.height = 128;
  const c = sheet.getContext('2d');
  c.font = '700 84px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  NUMBERS.forEach((number, i) => c.fillText(number, i * 128 + 64, 70));
  return sheet;
}

/* Devolve null sem placa de vídeo: aí quem desenha é pool-view.js. */
export function createScene(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(shader));
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawDigits());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const at = (name) => gl.getUniformLocation(program, name);
  const spot = Object.fromEntries(['size', 'eye', 'right', 'up', 'ahead', 'lens', 'shift', 'samples', 'ball', 'spin', 'paint', 'aim', 'pocket'].map((name) => [name, at(name)]));
  gl.uniform3fv(spot.paint, PAINT.flat());

  let camera;
  const aimCamera = (eye, target) => {
    const ahead = unit(sub(target, eye));
    const right = unit(cross(ahead, [0, 1, 0]));
    return { eye, ahead, right, up: cross(right, ahead) };
  };
  /* Celular: a mesa vai de uma lateral à outra e do fim do texto (`top`) até quase o pé da tela.
     Quanto mais alta a câmera, mais comprida a mesa aparece; a busca acha a altura que encaixa. */
  const frameTall = (aspect, top) => {
    let [low, high] = [70, 900];
    for (let i = 0; i < 24; i += 1) {
      const height = (low + high) / 2;
      const view = aimCamera([-110, height, 50], [80, 0, 50]);
      const spot = (x, z) => { const v = sub([x, 4, z], view.eye); const d = dot(v, view.ahead); return [dot(v, view.right) / d, dot(v, view.up) / d]; };
      const [side, near] = spot(-11, 111);
      const zoom = (aspect * 0.5) / side;
      const dy = -0.455 - near * zoom;
      camera = { ...view, zoom, dy, dx: 0 };
      if (0.5 - (spot(211, 50)[1] * zoom + dy) > top) low = height; else high = height;
    }
  };
  const frameWide = (aspect) => {
    camera = { ...aimCamera([-118, 104, 96], [104, 0, 44]), zoom: Math.min(1.3, aspect * 0.78), dy: -0.07, dx: aspect * 0.21 };
  };

  return {
    resize(top) {
      const aspect = canvas.clientWidth / canvas.clientHeight;
      if (aspect < 1) frameTall(aspect, top); else frameWide(aspect);
    },
    /* Ponto da mesa -> fração da tela, e o caminho de volta. */
    project([x, y, z]) {
      const v = sub([x, y, z], camera.eye);
      const depth = dot(v, camera.ahead) / camera.zoom;
      const aspect = canvas.clientWidth / canvas.clientHeight;
      return [(dot(v, camera.right) / depth + camera.dx) / aspect + 0.5, 0.5 - (dot(v, camera.up) / depth + camera.dy)];
    },
    unproject(fx, fy, height) {
      const aspect = canvas.clientWidth / canvas.clientHeight;
      const a = (fx - 0.5) * aspect - camera.dx;
      const b = 0.5 - fy - camera.dy;
      const d = camera.ahead.map((value, i) => value * camera.zoom + camera.right[i] * a + camera.up[i] * b);
      const t = (height - camera.eye[1]) / Math.min(d[1], -0.02);
      return [camera.eye[0] + d[0] * t, camera.eye[2] + d[2] * t];
    },
    draw(pool, spins, aim, samples) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(spot.size, canvas.width, canvas.height);
      gl.uniform3fv(spot.eye, camera.eye); gl.uniform3fv(spot.right, camera.right);
      gl.uniform3fv(spot.up, camera.up); gl.uniform3fv(spot.ahead, camera.ahead);
      gl.uniform2f(spot.lens, camera.zoom, camera.dy); gl.uniform1f(spot.shift, camera.dx);
      gl.uniform1f(spot.samples, samples);
      gl.uniform4fv(spot.ball, pool.balls.flatMap(({ x, y, potted }) => [x, pool.radius, y, potted ? 0 : 1]));
      gl.uniform4fv(spot.spin, spins.flat());
      gl.uniform2fv(spot.pocket, pool.pockets.flatMap(({ x, y }) => [x, y]));
      gl.uniform4f(spot.aim, aim ? Math.cos(aim.angle) : 1, aim ? Math.sin(aim.angle) : 0, aim ? aim.reach : 0, aim ? aim.power : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
