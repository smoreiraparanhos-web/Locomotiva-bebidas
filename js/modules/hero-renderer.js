/* Pintor da abertura em WebGL. Recebe quadros da locomotiva (com fundo transparente) e
   compõe a cena em camadas: vapor atrás, máquina, luz do farol e vapor na frente.

   O vapor é ruído fractal, caro por pixel. Por isso é calculado numa textura pequena
   (primeiro passo) e só ampliado na composição (segundo passo). */
const VERTEX = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

const STEAM = `
precision highp float; varying vec2 uv; uniform float aspect,time,progress;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return v;}
float plume(vec2 p,vec2 speed,float seed){
  p+=seed; float warp=fbm(p+speed*time); return fbm(p*1.3+speed*1.7*time+warp*1.9);}
void main(){
  vec2 p=vec2(uv.x*aspect,uv.y)/(1.+progress*.7);
  float back=plume(p*2.1,vec2(-.030,-.045),0.);
  float front=plume(p*2.7,vec2(.045,-.030),9.);
  float mist=smoothstep(.52,-.05,uv.y);
  gl_FragColor=vec4(smoothstep(.34,.80,back),smoothstep(.40,.92,front)*mist,0.,1.);
}`;

const COMPOSE = `
precision highp float; varying vec2 uv;
uniform sampler2D frame,steam; uniform vec2 cover,focus,lamp; uniform float aspect,progress,flicker;
void main(){
  vec4 engine=texture2D(frame,clamp(focus+(uv-focus)*cover,0.,1.));
  vec2 vapor=texture2D(steam,uv).rg;
  vec2 toLamp=(uv-lamp)*vec2(aspect,1.);
  float distance_=length(toLamp);
  float glow=(.10+progress*.30)/(.10+distance_*distance_*7.)*flicker;
  vec3 night=vec3(.063,.063,.059);
  vec3 warm=vec3(1.,.70,.40), pale=vec3(.62,.53,.46);
  /* contraluz: o vapor de trás acende perto da chaminé e apaga nas bordas */
  float rim=smoothstep(.95,.05,length((uv-lamp-vec2(.02,.24))*vec2(aspect*.62,.95)));
  vec3 color=night+mix(pale,warm,.45)*vapor.r*rim*1.05;
  color=mix(color,engine.rgb,engine.a);
  color=mix(color,mix(pale*.55,warm,clamp(glow*.9,0.,1.)),vapor.g*(.50+glow*.3));
  color+=warm*glow*(.20+vapor.g*.25);
  gl_FragColor=vec4(color,1.);
}`;

const STEAM_WIDTH = 240;

function buildProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragmentSource]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const locations = new Map();
  const at = (name) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name);
  };
  return { program, at };
}

function buildTexture(gl) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
  return texture;
}

/* Devolve null quando não há WebGL: o pôster estático continua no lugar. */
export function createHeroRenderer(canvas, { frameRatio, focus, maxWidth }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const steamPass = buildProgram(gl, STEAM);
  const composePass = buildProgram(gl, COMPOSE);
  const frameTexture = buildTexture(gl);
  const steamTexture = buildTexture(gl);
  const framebuffer = gl.createFramebuffer();
  const steamSize = { width: STEAM_WIDTH, height: STEAM_WIDTH };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  let aspect = 1;
  let cover = [1, 1];

  /* Da imagem para a tela, já com o corte do `cover` (frações, origem embaixo). */
  const project = (point) => point.map((value, axis) => focus[axis] + (value - focus[axis]) / cover[axis]);

  return {
    project,

    resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      aspect = clientWidth / clientHeight;
      canvas.width = Math.min(maxWidth, Math.round(clientWidth * Math.min(devicePixelRatio, 2)));
      canvas.height = Math.round(canvas.width / aspect);
      // O mesmo corte de `object-fit: cover`, feito na coordenada da textura.
      cover = aspect > frameRatio ? [1, frameRatio / aspect] : [aspect / frameRatio, 1];
      steamSize.height = Math.max(1, Math.round(STEAM_WIDTH / aspect));
      gl.bindTexture(gl.TEXTURE_2D, steamTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, steamSize.width, steamSize.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, steamTexture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },

    setFrame(image) {
      gl.bindTexture(gl.TEXTURE_2D, frameTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    },

    /* `lamp`: posição do farol na tela, vinda de `project`. */
    draw({ seconds, progress, lamp }) {
      gl.useProgram(steamPass.program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, steamSize.width, steamSize.height);
      gl.uniform1f(steamPass.at('aspect'), aspect);
      gl.uniform1f(steamPass.at('time'), seconds);
      gl.uniform1f(steamPass.at('progress'), progress);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(composePass.program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, steamTexture);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, frameTexture);
      gl.uniform1i(composePass.at('steam'), 1);
      gl.uniform1i(composePass.at('frame'), 0);
      gl.uniform2f(composePass.at('cover'), ...cover);
      gl.uniform2f(composePass.at('focus'), ...focus);
      gl.uniform2f(composePass.at('lamp'), ...lamp);
      gl.uniform1f(composePass.at('aspect'), aspect);
      gl.uniform1f(composePass.at('progress'), progress);
      gl.uniform1f(composePass.at('flicker'), 1 + Math.sin(seconds * 7.3) * 0.02 + Math.sin(seconds * 2.1) * 0.03);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
