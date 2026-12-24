/** Rendu WebGL2 d'une sphère texturée, sans bibliothèque 3D. */

/** Rayon de la lentille rapporté à la demi-largeur du canvas. */
export const LENS_RADIUS = 0.86;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D earth;
uniform float size, lat0, lon0, zoom, radius, texWidth;
out vec4 color;
const float PI = 3.14159265;

void main() {
  vec2 p = (gl_FragCoord.xy / size * 2.0 - 1.0) / radius;
  float r = length(p);
  float close = smoothstep(1.0, 3.0, zoom);
  float edge = 4.0 / (size * radius);

  // Halo d'atmosphère autour de la lentille.
  float glow = (1.0 - smoothstep(1.0, 1.12, r)) * 0.7;
  vec4 halo = vec4(vec3(0.55, 0.82, 0.96) * glow, glow);
  if (r > 1.0) { color = halo; return; }

  vec2 q = p / zoom;
  float z = sqrt(max(0.0, 1.0 - dot(q, q)));
  float y = q.y * cos(lat0) + z * sin(lat0);
  float front = -q.y * sin(lat0) + z * cos(lat0);
  float lat = asin(clamp(y, -1.0, 1.0));
  float lon = lon0 + atan(q.x, front);
  vec2 uv = vec2(fract(lon / (2.0 * PI) + 0.5), 0.5 - lat / PI);

  // Niveau de détail explicite : évite une couture à la ligne de changement de date.
  float texels = texWidth / (2.0 * PI) / (size * 0.5 * radius * zoom);
  vec3 land = textureLod(earth, uv, max(0.0, log2(texels))).rgb;
  land = min(pow(land, vec3(0.82)) * 1.12, 1.0);

  // Lumière en haut à gauche, estompée en vue rapprochée.
  vec3 normal = vec3(q, z);
  float light = clamp(0.3 + 0.85 * dot(normal, normalize(vec3(-0.45, 0.5, 0.75))), 0.0, 1.1);
  land *= mix(light, 1.05, close);
  land = mix(land, vec3(0.55, 0.8, 1.0), pow(1.0 - z, 2.5) * 0.8);
  // Liseré clair de la lentille.
  land = mix(land, vec3(1.0), smoothstep(0.975, 0.99, r) * close * 0.85);

  float alpha = 1.0 - smoothstep(1.0 - edge, 1.0, r);
  color = vec4(land, 1.0) * alpha + halo * (1.0 - alpha);
}`;

export interface SphereRenderer {
  draw: (view: { lat: number; lon: number; zoom: number }, size: number) => void;
  destroy: () => void;
}

/** Renvoie null si WebGL2 est indisponible. */
export function createSphereRenderer(
  canvas: HTMLCanvasElement,
  textureUrl: string,
  onReady: () => void,
): SphereRenderer | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    size: uniform("size"),
    lat0: uniform("lat0"),
    lon0: uniform("lon0"),
    zoom: uniform("zoom"),
    radius: uniform("radius"),
    texWidth: uniform("texWidth"),
  };

  const texture = gl.createTexture();
  let loaded = false;
  const image = new Image();
  image.onload = () => {
    // Certains petits appareils limitent la taille des textures.
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const width = Math.min(image.width, max);
    let source: TexImageSource = image;
    if (width < image.width) {
      const small = document.createElement("canvas");
      small.width = width;
      small.height = width / 2;
      small.getContext("2d")?.drawImage(image, 0, 0, width, width / 2);
      source = small;
    }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1f(uniforms.texWidth, width);
    loaded = true;
    onReady();
  };
  image.src = textureUrl;

  return {
    draw(view, size) {
      if (!loaded) return;
      if (canvas.width !== size) canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
      gl.uniform1f(uniforms.size, size);
      gl.uniform1f(uniforms.lat0, view.lat);
      gl.uniform1f(uniforms.lon0, view.lon);
      gl.uniform1f(uniforms.zoom, view.zoom);
      gl.uniform1f(uniforms.radius, LENS_RADIUS);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      image.onload = null;
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}