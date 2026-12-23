"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CONTEXT_NODES, MUSCLE_NODES, SKIN_NODE, nodesForMuscle, nodesForMuscles } from "@/lib/anatomyMuscles";
import type { MuscleId } from "@/lib/muscles";

const MODEL_URL = "/models/human-anatomy.glb";
const TURN_SECONDS = 18;
const CONTEXT = new Set<string>(CONTEXT_NODES);
const MUSCLE_NODE_NAMES = new Set(Object.values(MUSCLE_NODES).flat());

const SLATE = new THREE.Color("#3a4566");
const GOLD = new THREE.Color("#ffc23d");
const GOLD_EMISSIVE = new THREE.Color("#7a4d00");
const CONTEXT_COLOR = new THREE.Color("#2a3350");
const PULSE_EMISSIVE = new THREE.Color("#ffb020");

type PaintedMesh = {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  node: string;
  kind: "muscle" | "context" | "skin";
};

type FrameBounds = {
  center: THREE.Vector3;
  height: number;
  radius: number;
};

export function AnatomyViewer({ active, pulse }: { active: MuscleId[]; pulse: MuscleId | null }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const pulseRef = useRef(pulse);
  const pulseStarted = useRef(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  activeRef.current = active;
  pulseRef.current = pulse;

  useEffect(() => {
    pulseStarted.current = performance.now();
  }, [pulse]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let frame = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const painted: PaintedMesh[] = [];
    let bounds: FrameBounds | null = null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 20);
    const turntable = new THREE.Group();
    scene.add(turntable);

    scene.add(new THREE.HemisphereLight(0xd5e2ff, 0x1a2238, 0.95));

    const key = new THREE.DirectionalLight(0xfff6ea, 1.85);
    key.position.set(2.4, 3.4, 3.6);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x9eb4d8, 0.55);
    fill.position.set(-1.2, 0.4, 2.6);
    scene.add(fill);

    const rimRear = new THREE.DirectionalLight(0xc5d6ff, 2.15);
    rimRear.position.set(0.4, 2.2, -3.6);
    scene.add(rimRear);

    const rimSide = new THREE.DirectionalLight(0xe7eeff, 1.35);
    rimSide.position.set(-3.4, 1.1, 0.6);
    scene.add(rimSide);

    const rimSideRight = new THREE.DirectionalLight(0xd5e4ff, 1.05);
    rimSideRight.position.set(3.2, 0.8, -0.4);
    scene.add(rimSideRight);

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setStatus("error");
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.dataset.anatomy = "loading";
    host.appendChild(renderer.domElement);

    const resize = () => {
      if (!renderer) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      frameCamera(camera, bounds);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now();
    let modelReady = false;
    let appliedKey = "";
    let wasPulsing = false;

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }
        turntable.add(gltf.scene);
        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          const node = namedNode(mesh);
          const kind = node === SKIN_NODE ? "skin" : CONTEXT.has(node) ? "context" : "muscle";
          painted.push({ mesh, material: paintMaterial(mesh, kind), node, kind });
        });
        bounds = measureBounds(turntable);
        modelReady = true;
        resize();
        applyHighlights(painted, activeRef.current, null, 0);
        appliedKey = activeRef.current.join(",");
        renderer!.domElement.dataset.anatomy = "ready";
        setStatus("ready");
      },
      undefined,
      () => {
        if (!disposed) {
          renderer!.domElement.dataset.anatomy = "error";
          setStatus("error");
        }
      },
    );

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!renderer) return;
      if (modelReady && !reduceMotion.matches) {
        const elapsed = (performance.now() - startedAt) / 1000;
        turntable.rotation.y = ((elapsed * Math.PI * 2) / TURN_SECONDS) % (Math.PI * 2);
      }
      if (modelReady) {
        const keyNow = activeRef.current.join(",");
        const pulseId = pulseRef.current;
        const pulseAge = pulseId ? (performance.now() - pulseStarted.current) / 1000 : 0;
        const pulsing = Boolean(pulseId) && pulseAge < 1.4;
        if (keyNow !== appliedKey || pulsing || wasPulsing) {
          const wave = pulsing ? Math.sin((pulseAge / 1.4) * Math.PI) : 0;
          applyHighlights(painted, activeRef.current, pulsing ? pulseId : null, wave);
          appliedKey = keyNow;
        }
        wasPulsing = pulsing;
        renderer.domElement.dataset.anatomyAngle = String(Math.round((turntable.rotation.y * 180) / Math.PI) % 360);
      }
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(tick);
    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const item of painted) item.material.dispose();
      disposeObject(turntable);
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, []);

  return (
    <div className="anatomy-viewer" ref={hostRef}>
      {status !== "ready" ? (
        <p className="anatomy-status">{status === "error" ? "The 3D anatomy model could not load." : "Loading 3D anatomy…"}</p>
      ) : null}
    </div>
  );
}

function namedNode(object: THREE.Object3D): string {
  let current: THREE.Object3D | null = object;
  while (current) {
    if (MUSCLE_NODE_NAMES.has(current.name) || CONTEXT.has(current.name) || current.name === SKIN_NODE) {
      return current.name;
    }
    current = current.parent;
  }
  return object.name;
}

function paintMaterial(mesh: THREE.Mesh, kind: PaintedMesh["kind"]): THREE.MeshStandardMaterial {
  const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const entry of source) entry?.dispose();
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    color: kind === "muscle" ? SLATE : CONTEXT_COLOR,
    roughness: kind === "skin" ? 0.62 : 0.75,
    metalness: kind === "skin" ? 0.02 : 0.08,
    transparent: kind === "skin",
    opacity: kind === "skin" ? 0.35 : 1,
    depthWrite: kind !== "skin",
  });
  mesh.material = material;
  return material;
}

function applyHighlights(painted: PaintedMesh[], active: MuscleId[], pulse: MuscleId | null, wave: number) {
  const worked = nodesForMuscles(active);
  const pulsed = pulse ? new Set(nodesForMuscle(pulse)) : null;
  for (const item of painted) {
    if (item.kind !== "muscle") continue;
    const on = worked.has(item.node);
    const boost = pulsed?.has(item.node) ? wave : 0;
    item.material.color.copy(on ? GOLD : SLATE);
    item.material.roughness = on ? 0.48 : 0.75;
    item.material.metalness = 0.08;
    if (on) {
      item.material.emissive.copy(boost > 0 ? PULSE_EMISSIVE : GOLD_EMISSIVE);
      item.material.emissiveIntensity = 0.38 + boost * 0.95;
    } else {
      item.material.emissive.set("#000000");
      item.material.emissiveIntensity = 0;
    }
  }
}

function measureBounds(turntable: THREE.Group): FrameBounds {
  const box = new THREE.Box3().setFromObject(turntable);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  return {
    center,
    height: size.y,
    radius: Math.hypot(size.x, size.z) * 0.5,
  };
}

function frameCamera(camera: THREE.PerspectiveCamera, bounds: FrameBounds | null) {
  if (!bounds) {
    camera.position.set(0, 0, 3.4);
    camera.lookAt(0, 0, 0);
    return;
  }
  const pad = 1.04;
  const halfHeight = (bounds.height * pad) / 2;
  const radius = bounds.radius * pad;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(camera.aspect, 0.2));
  const distance = Math.max(halfHeight / Math.tan(vFov / 2), radius / Math.tan(hFov / 2));
  camera.position.set(bounds.center.x, bounds.center.y, bounds.center.z + distance);
  camera.near = Math.max(0.05, distance - 2.4);
  camera.far = distance + 4;
  camera.lookAt(bounds.center);
  camera.updateProjectionMatrix();
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
    else material?.dispose();
  });
}
