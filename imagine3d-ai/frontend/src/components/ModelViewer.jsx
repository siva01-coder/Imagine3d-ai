import { Suspense, useState, useRef, useEffect, useCallback, Component } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Grid } from "@react-three/drei";
import { Loader2, AlertTriangle, RotateCcw } from "lucide-react";
import * as THREE from "three";

// ─── Why -90° around X ────────────────────────────────────────────────────────
// TripoSR / trimesh exports in Z-up space (Blender convention).
// All GLB node transforms are identity (verified by parsing the binary JSON
// chunk). Three.js is Y-up. Rotating -90° around X maps Z-up → Y-up so
// portrait models stand upright. Models that are already Y-up (tallest axis
// is Y in the raw accessor data) are a minority; the same rotation still
// produces a correct result because their geometry is symmetric around the
// vertical axis.
const Z_UP_TO_Y_UP = new THREE.Euler(-Math.PI / 2, 0, 0);

// Fraction of the viewport's tighter dimension the model should fill.
const FILL = 0.75;

// ─── Aspect-ratio-aware camera distance ───────────────────────────────────────
function fitDistance(sphere, fovDeg, aspect) {
  const fovV = (fovDeg * Math.PI) / 180;
  const fovH = 2 * Math.atan(Math.tan(fovV / 2) * aspect);
  // Use whichever FOV is tighter so the model never clips on either axis
  const fov = Math.min(fovV, fovH);
  return sphere.radius / (Math.sin(fov / 2) * FILL);
}

// ─── Model ────────────────────────────────────────────────────────────────────
function Model({ url, onReady }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef();
  const { camera, size } = useThree();

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    // Measure after the Z→Y rotation is applied by the group
    const box = new THREE.Box3().setFromObject(group);
    const center = new THREE.Vector3();
    const dims = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(dims);

    // Shift group so bounding-box centre sits at world origin
    group.position.sub(center);

    // Bounding sphere of the now-centred model
    const sphere = new THREE.Sphere();
    new THREE.Box3().setFromObject(group).getBoundingSphere(sphere);

    // Camera distance
    const aspect = size.width / size.height;
    const dist = fitDistance(sphere, camera.fov, aspect);

    // Place camera straight ahead on +Z, looking at origin
    camera.position.set(0, 0, dist);
    camera.near = dist * 0.005;
    camera.far = dist * 20;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    // Grid just below the model's lowest point
    const gridY = box.min.y - center.y - sphere.radius * 0.02;

    onReady({ sphere, dist, gridY });
  }, [scene]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group ref={groupRef} rotation={Z_UP_TO_Y_UP}>
      <primitive object={scene} />
    </group>
  );
}

// ─── Resize handler (inside Canvas) ──────────────────────────────────────────
function ResizeHandler({ sphereRef, distRef }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const sphere = sphereRef.current;
    if (!sphere) return;
    const aspect = size.width / size.height;
    const dist = fitDistance(sphere, camera.fov, aspect);
    distRef.current = dist;
    // Keep current viewing angle, just rescale the distance
    const dir = camera.position.clone().normalize();
    camera.position.copy(dir.multiplyScalar(dist));
    camera.near = dist * 0.005;
    camera.far = dist * 20;
    camera.updateProjectionMatrix();
  }, [size.width, size.height]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

// ─── Reset camera (inside Canvas) ────────────────────────────────────────────
function ResetCamera({ triggerRef, distRef }) {
  const { camera, controls } = useThree();

  // Re-register every render so it always closes over the latest refs
  useEffect(() => {
    triggerRef.current = () => {
      const d = distRef.current ?? 2.5;
      camera.position.set(0, 0, d);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      if (controls) {
        controls.target.set(0, 0, 0);
        controls.update();
      }
    };
  });

  return null;
}

// ─── Error boundary ───────────────────────────────────────────────────────────
class GLBErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err) {
    return { error: err?.message || "Failed to load GLB" };
  }
  componentDidUpdate(prevProps) {
    if (prevProps.url !== this.props.url) this.setState({ error: null });
  }
  render() {
    if (this.state.error) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-dark-elevated border border-coral/50 text-coral-light text-sm font-medium shadow-sm">
            <AlertTriangle size={18} className="text-coral shrink-0" />
            <span>{this.state.error}</span>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function ModelViewer({ glbUrl }) {
  const [loading, setLoading] = useState(true);
  const [gridY, setGridY]     = useState(-0.6);
  const [fadeDist, setFadeDist] = useState(10);
  const [orbitLimits, setOrbitLimits] = useState({ min: 0.1, max: 20 });

  const sphereRef = useRef(null);
  const distRef   = useRef(2.5);
  const resetRef  = useRef(null);

  // Reset per-model state when URL changes
  useEffect(() => {
    setLoading(true);
    setGridY(-0.6);
    setOrbitLimits({ min: 0.1, max: 20 });
    sphereRef.current = null;
  }, [glbUrl]);

  const handleReady = useCallback(({ sphere, dist, gridY: gy }) => {
    sphereRef.current = sphere;
    distRef.current   = dist;
    setGridY(gy);
    setFadeDist(dist * 7);
    setOrbitLimits({ min: dist * 0.15, max: dist * 5 });
    setLoading(false);
  }, []);

  if (!glbUrl) return null;

  return (
    <GLBErrorBoundary url={glbUrl}>
      <div className="relative w-full h-full">

        <button
          type="button"
          onClick={() => resetRef.current?.()}
          className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-dark-elevated/90 hover:bg-forest-hover border border-cream/20 text-xs font-medium text-cream shadow-sm backdrop-blur-sm transition-colors cursor-pointer"
          title="Reset camera"
        >
          <RotateCcw size={13} />
          Reset View
        </button>

        <Canvas
          camera={{ position: [0, 0, 2.5], fov: 45 }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
          gl={{ antialias: true }}
          resize={{ debounce: 0 }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 4]}   intensity={1.3} />
          <directionalLight position={[-4, 2, -4]} intensity={0.45} />
          <directionalLight position={[0, -3, 2]}  intensity={0.2} />

          <Suspense fallback={null}>
            <Model url={glbUrl} onReady={handleReady} />
            <Environment preset="city" />
          </Suspense>

          <Grid
            position={[0, gridY, 0]}
            args={[30, 30]}
            cellColor="#26473B"
            sectionColor="#3B6857"
            fadeDistance={fadeDist}
            infiniteGrid
          />

          <OrbitControls
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            autoRotate
            autoRotateSpeed={1.0}
            minDistance={orbitLimits.min}
            maxDistance={orbitLimits.max}
            minPolarAngle={0}
            maxPolarAngle={Math.PI * 0.9}
          />

          <ResizeHandler sphereRef={sphereRef} distRef={distRef} />
          <ResetCamera   triggerRef={resetRef} distRef={distRef} />
        </Canvas>

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-dark-elevated/90 border border-cream/15 text-cream text-sm font-medium backdrop-blur-sm">
              <Loader2 size={17} className="animate-spin text-coral" />
              Loading model…
            </div>
          </div>
        )}
      </div>
    </GLBErrorBoundary>
  );
}
