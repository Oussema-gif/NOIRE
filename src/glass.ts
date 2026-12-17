import vertex from './glass.vert?raw'
import fragment from './glass.frag?raw'

// Survey points on the 1104 × 1424 master. The bevel breaks at each optical ridge.
export function geometry() {
  const data: number[] = []
  const point = (x: number, y: number, z: number, u: number, v: number, material = 0, normal = 0) => [
    (x - 552) / 1424,
    (712 - y) / 1424,
    z / 1424,
    u / 1104,
    v / 1424,
    material,
    normal,
  ]
  function strip(a: number[][], b: number[][]) {
    for (let i = 1; i < a.length; i++)
      data.push(...a[i - 1], ...a[i], ...b[i], ...a[i - 1], ...b[i], ...b[i - 1])
  }
  const rows = [
    [414, 132],
    [420, 119],
    [488, 61],
    [505, 58],
    [1180, 58],
    [1313, 59],
    [1327, 64],
    [1390, 124],
    [1396, 138],
  ]
  let front: number[][] = []
  let sides: number[][][] = [[], []]
  for (const [y, left] of rows) {
    const edge = (x: number) => Math.min(1104 - left, Math.max(left, x))
    const ridge = Math.min(1, (y - 414) / 75, (1396 - y) / 75)
    const row = [58, 82, 110, 150, 200, 552, 904, 954, 994, 1022, 1046].map((u) => {
      const x = edge(u)
      const cut = Math.max(0, 150 - Math.min(u, 1104 - u)) * ridge
      return point(x, y, 210 - cut * 0.59 - (1 - ridge) * 44, x, y, 0, (Math.sign(u - 552) * cut) / 110)
    })
    if (front.length) strip(front, row)
    front = row
    const next = [-1, 1].map((sign, i) => {
      const start = 210 - ridge * 54 - (1 - ridge) * 44
      // A folded strip of the unprinted edge supplies the end grain of the glass.
      const side = [0, 0.06, 0.13, 0.24, 0.45, 0.55, 0.76, 0.87, 0.94, 1].map((t, k) => {
        const uv = [60, 105, 151, 211, 292, 292, 211, 151, 105, 60][k]
        const x = 552 + sign * (552 - left + 5 * Math.sin(Math.PI * t))
        return point(x, y, start * (1 - t * 2), edge(sign < 0 ? uv : 1104 - uv), y, 1, sign * 1.57)
      })
      if (sides[i].length) strip(sides[i], side)
      return side
    })
    sides = next
  }
  // Cylindrical closure. Repeat only the ribbed material around the back.
  for (const [r, top, bottom, curve] of [
    [179, 345, 418, 6],
    [235, 14, 344, 34],
  ]) {
    const ring = (t: number) =>
      Array.from({ length: 129 }, (_, i) => {
        const a = (i * Math.PI) / 64,
          x = Math.sin(a),
          z = Math.cos(a)
        const y = top + (bottom - top) * t
        return point(
          552 + x * r,
          y + curve * (1 - z) * (0.94 - t * 0.6),
          z * r,
          552 + Math.asin(x) * r * 0.63,
          y + curve * (1 - Math.sqrt(1 - (Math.asin(x) * 0.63) ** 2)) * (1 - t * 0.65),
          2,
          a,
        )
      })
    strip(ring(0), ring(1))
  }
  return new Float32Array(data)
}

export function makeGlass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program)!)
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const mesh = geometry()
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW)
  for (const [attr, n, start] of [
    ['position', 3, 0],
    ['uv', 2, 3],
    ['surface', 2, 5],
  ] as const) {
    const location = gl.getAttribLocation(program, attr)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, n, gl.FLOAT, false, 28, start * 4)
  }
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.enable(gl.DEPTH_TEST)
  const turn = gl.getUniformLocation(program, 'turn'),
    light = gl.getUniformLocation(program, 'light')
  let current: HTMLImageElement | undefined
  return {
    draw(image: HTMLImageElement, yaw: number, shine: number, size: number) {
      if (gl.isContextLost() || !image.complete || !image.naturalWidth) return false
      if (image !== current) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        gl.generateMipmap(gl.TEXTURE_2D)
        current = image
      }
      if (canvas.width !== size) {
        canvas.width = canvas.height = size
        gl.viewport(0, 0, size, size)
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(turn, yaw)
      gl.uniform1f(light, shine)
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 7)
      return true
    },
    destroy() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
