import { build } from 'esbuild'
import { copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const exports = [
  'ACESFilmicToneMapping',
  'AdditiveBlending',
  'AmbientLight',
  'BoxGeometry',
  'BufferGeometry',
  'CanvasTexture',
  'CatmullRomCurve3',
  'CircleGeometry',
  'Color',
  'ConeGeometry',
  'CylinderGeometry',
  'DirectionalLight',
  'DoubleSide',
  'EdgesGeometry',
  'ExtrudeGeometry',
  'Float32BufferAttribute',
  'FogExp2',
  'Group',
  'HemisphereLight',
  'IcosahedronGeometry',
  'InstancedMesh',
  'LineBasicMaterial',
  'LineSegments',
  'Matrix4',
  'Mesh',
  'MeshBasicMaterial',
  'MeshPhysicalMaterial',
  'MeshStandardMaterial',
  'Object3D',
  'OctahedronGeometry',
  'PCFSoftShadowMap',
  'PerspectiveCamera',
  'PlaneGeometry',
  'PointLight',
  'Points',
  'PointsMaterial',
  'Quaternion',
  'Raycaster',
  'RingGeometry',
  'SRGBColorSpace',
  'Scene',
  'Shape',
  'SphereGeometry',
  'TorusGeometry',
  'TubeGeometry',
  'Vector2',
  'Vector3',
  'WebGLRenderer',
]

await build({
  absWorkingDir: root,
  stdin: { contents: `export { ${exports.join(', ')} } from 'three'`, resolveDir: root },
  format: 'iife',
  globalName: 'SpatialThree',
  outfile: 'public/vendor/spatial-three.min.js',
  bundle: true,
  minify: true,
  legalComments: 'none',
  banner: { js: '/*! Three.js | MIT | See spatial-three.LICENSE.txt */' },
})

await copyFile(
  new URL('../node_modules/three/LICENSE', import.meta.url),
  new URL('../public/vendor/spatial-three.LICENSE.txt', import.meta.url)
)
console.log('Built public/vendor/spatial-three.min.js')
