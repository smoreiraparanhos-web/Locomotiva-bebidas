/* Gera as madeiras de fundo com a mesma fórmula de pool-scene.js, para a página inteira ser do mesmo material.
   Uso: node tools/assets/wood.mjs (precisa do Playwright e do ImageMagick) */
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';

const { chromium } = createRequire(import.meta.url)('playwright');
const source = readFileSync(new URL('../../js/modules/pool-scene.js', import.meta.url), 'utf8');
const formula = source.slice(source.indexOf('float hash(vec2 p)'), source.indexOf('vec3 turn(vec4 q'));
const LOOKS = {
  parede: { size: [1600, 1100], body: 'float n = floor(p.x / 200.); vec3 c = wood(vec2(p.y * .16 + n * 47., p.x * .13 + n * 31.)) * (.62 + .5 * hash(vec2(n, 3.))); float e = min(mod(p.x, 200.), 200. - mod(p.x, 200.)); c *= .2 + .8 * smoothstep(0., 5., e); c = pow(c * .62, vec3(1.25));' },
  tampo: { size: [1600, 1100], body: 'float n = floor(p.y / 275.); vec3 c = wood(vec2(p.x * .11 + n * 63., p.y * .1 + n * 17.)) * (.8 + .4 * hash(vec2(n, 8.))); float e = min(mod(p.y, 275.), 275. - mod(p.y, 275.)); c *= .3 + .7 * smoothstep(0., 4., e); c = pow(c * .85, vec3(1.3)); c *= .75 + .5 * fbm(p * .004);' },
};
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
for (const [name, { size, body }] of Object.entries(LOOKS)) {
  const data = await page.evaluate(([w, h, code]) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, code]].forEach(([type, text]) => {
      const shader = gl.createShader(type); gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    });
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas.toDataURL('image/png');
  }, [...size, `precision highp float;\n${formula}\nvoid main() { vec2 p = gl_FragCoord.xy; ${body} gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), 1.); }`]);
  const file = `${tmpdir()}/${name}.png`;
  writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  execFileSync('convert', [file, '-quality', '62', new URL(`../../assets/images/wood/${name}.webp`, import.meta.url).pathname]);
  rmSync(file);
}
await browser.close();
