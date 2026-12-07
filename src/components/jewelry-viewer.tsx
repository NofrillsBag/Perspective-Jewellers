import { useEffect, useId, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { productDescriptions, viewerKeyAction } from '@/lib/viewer-accessibility';
import type { Metal, ProductId } from '@/lib/products';

type ViewerProps = { kind: ProductId; metal: Metal; onMetalChange: (metal: Metal) => void };
export default function JewelryViewer({ kind, metal, onMetalChange }: ViewerProps) {
  const container = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const descriptionId = useId();
  const helpId = useId();
  const [rotating, setRotating] = useState(false);
  const metalRef = useRef<Metal>(metal);
  metalRef.current = metal;
  const applyMetal = useRef<(() => void) | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setError(true); return; }
    const tokenColor = (name: string) => {
      const probe = document.createElement('span');
      probe.style.color = `var(${name})`;
      element.append(probe);
      const color = getComputedStyle(probe).color;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) { ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1); const p = ctx.getImageData(0, 0, 1, 1).data; probe.remove(); return new THREE.Color(`rgb(${p[0]}, ${p[1]}, ${p[2]})`); }
      probe.remove(); return new THREE.Color();
    };
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
    camera.position.set(0, .4, 6.8);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, .04);
    scene.environment = environment.texture;
    room.dispose();
    const material = new THREE.MeshStandardMaterial({ color: tokenColor(`--model-${metalRef.current}`), metalness: 1, roughness: .2 });
    applyMetal.current = () => material.color.copy(tokenColor(`--model-${metalRef.current}`));
    const group = new THREE.Group();
    const makeHoop = (radius: number, thickness: number) => {
      const geometry = new THREE.TorusGeometry(radius, thickness, 32, 160);
      const position = geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), y = position.getY(i), a = Math.atan2(y, x);
        const ripple = 1 + .055 * Math.sin(a * 3) + .025 * Math.cos(a * 5);
        position.setXYZ(i, x * ripple, y * ripple, position.getZ(i) * (1 + .1 * Math.sin(a * 2)));
      }
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, material);
    };
    // Small helpers so every product shares the same metal material and finish switcher.
    const mesh = (geometry: THREE.BufferGeometry, mat: THREE.Material = material) => new THREE.Mesh(geometry, mat);
    const gemMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color('#2f8f5b'), metalness: .15, roughness: .08, flatShading: true });
    const pearlMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color('#f2ece0'), metalness: .1, roughness: .25 });
    const teardrop = (size: number) => { const m = mesh(new THREE.SphereGeometry(size, 40, 40)); m.scale.set(.75, 1.4, .6); return m; };
    const beadRing = (radius: number, count: number, size: number) => {
      const g = new THREE.Group();
      for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2; const b = mesh(new THREE.SphereGeometry(size, 20, 20)); b.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0); g.add(b); }
      return g;
    };
    if (kind === 'ring') { const ring = makeHoop(1, .2); ring.rotation.set(.15, -.35, .15); group.add(ring); }
    else if (kind === 'earrings') {
      [-.8, .8].forEach((x, i) => { const hoop = makeHoop(.62, .14); hoop.position.x = x; hoop.rotation.y = i ? -.3 : .3; group.add(hoop); });
    } else if (kind === 'necklace') {
      const chain = makeHoop(1.15, .035); chain.scale.y = 1.2; group.add(chain);
      const pendant = new THREE.Mesh(new THREE.SphereGeometry(.22, 32, 32), material); pendant.scale.set(.8, 1.3, .5); pendant.position.y = -1.37; group.add(pendant);
    } else if (kind === 'bracelet') {
      const beads = beadRing(1.25, 36, .1); beads.rotation.set(1.1, .3, 0); group.add(beads);
      const pearl = mesh(new THREE.SphereGeometry(.18, 32, 32), pearlMaterial); pearl.position.set(0, 1.25, 0); beads.add(pearl);
    } else if (kind === 'studs') {
      [-.85, .85].forEach(x => {
        const frame = mesh(new THREE.TorusGeometry(.38, .09, 24, 64)); frame.position.x = x; group.add(frame);
        const pearl = mesh(new THREE.SphereGeometry(.34, 40, 40), pearlMaterial); pearl.position.set(x, 0, 0); pearl.scale.z = .8; group.add(pearl);
      });
    } else if (kind === 'pendant') {
      const chain = makeHoop(1.15, .03); chain.scale.y = 1.15; group.add(chain);
      const bail = mesh(new THREE.TorusGeometry(.09, .03, 16, 32)); bail.position.y = -1.33; group.add(bail);
      const drop = teardrop(.34); drop.position.y = -1.7; group.add(drop);
    } else if (kind === 'cuff') {
      const cuff = mesh(new THREE.TorusGeometry(1.1, .2, 32, 120, Math.PI * 1.65)); cuff.scale.set(1, 1, .75); cuff.rotation.set(.35, 0, -Math.PI * .325 + Math.PI / 2); group.add(cuff);
    } else if (kind === 'gemring') {
      const band = makeHoop(1, .17); band.rotation.set(.15, -.35, .15); group.add(band);
      const setting = mesh(new THREE.CylinderGeometry(.32, .22, .25, 24)); setting.position.y = 1.12; setting.rotation.set(.15, -.35, .15); group.add(setting);
      const gem = mesh(new THREE.OctahedronGeometry(.34, 0), gemMaterial); gem.scale.y = .85; gem.position.y = 1.42; group.add(gem);
    } else if (kind === 'stack') {
      [-.5, 0, .5].forEach((y, i) => { const r = makeHoop(1 - i * .02, .09 + (i === 1 ? -.02 : 0)); r.rotation.set(Math.PI / 2 - .25, 0, 0); r.position.y = y * .8; group.add(r); });
      group.rotation.x = .25;
    } else if (kind === 'drops') {
      [-.8, .8].forEach(x => {
        const hook = mesh(new THREE.TorusGeometry(.14, .035, 16, 32)); hook.position.set(x, 1.1, 0); group.add(hook);
        const wire = mesh(new THREE.CylinderGeometry(.03, .03, .35, 12)); wire.position.set(x, .8, 0); group.add(wire);
        const drop = teardrop(.4); drop.position.set(x, .05, 0); group.add(drop);
      });
    } else {
      const chain = makeHoop(1.2, .03); chain.scale.y = .8; chain.position.y = .3; group.add(chain);
      [-.6, 0, .6].forEach((x, i) => { const b = mesh(new THREE.SphereGeometry(i === 1 ? .17 : .12, 24, 24), i === 1 ? pearlMaterial : material); b.position.set(x, .3 - .96 * Math.sqrt(1 - (x / 1.2) ** 2), 0); group.add(b); });
    }
    scene.add(group);
    const light = new THREE.DirectionalLight(tokenColor('--model-light'), 3);
    light.position.set(3, 4, 5); scene.add(light);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 3.5;
    controls.maxDistance = 10;
    controls.autoRotateSpeed = 2;
    controls.rotateSpeed = .65;
    controls.zoomSpeed = .65;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;
    controlsRef.current = controls;
    const pauseForInteraction = () => { controls.autoRotate = false; setRotating(false); };
    const focusViewer = () => element.focus({ preventScroll: true });
    controls.addEventListener('start', pauseForInteraction);
    renderer.domElement.addEventListener('pointerdown', focusViewer);
    const resize = () => { const width = element.clientWidth, height = element.clientHeight; if (!width || !height) return; renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => { frame = requestAnimationFrame(render); controls.update(Math.min(clock.getDelta(), .05)); renderer.render(scene, camera); };
    render();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); controls.removeEventListener('start', pauseForInteraction); renderer.domElement.removeEventListener('pointerdown', focusViewer); controls.dispose(); group.traverse(obj => { if (obj instanceof THREE.Mesh) obj.geometry.dispose(); }); material.dispose(); gemMaterial.dispose(); pearlMaterial.dispose(); environment.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove(); applyMetal.current = null; controlsRef.current = null; };
  }, [kind]);
  useEffect(() => { applyMetal.current?.(); }, [metal]);
  const pause = () => { if (controlsRef.current) controlsRef.current.autoRotate = false; setRotating(false); };
  const zoom = (factor: number) => { const controls = controlsRef.current; if (!controls) return; pause(); const offset = controls.object.position.clone().sub(controls.target); offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance)); controls.object.position.copy(controls.target).add(offset); controls.update(); };
  const reset = () => { pause(); controlsRef.current?.reset(); };
  const toggleRotation = () => { const controls = controlsRef.current; if (!controls) return; controls.autoRotate = !controls.autoRotate; setRotating(controls.autoRotate); };
  const rotate = (horizontal: number, vertical: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    pause();
    const spherical = new THREE.Spherical().setFromVector3(controls.object.position.clone().sub(controls.target));
    spherical.theta += horizontal;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi + vertical, .1, Math.PI - .1);
    controls.object.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
    controls.update();
  };
  const changeMetal = (value: Metal) => onMetalChange(value);
  return <>
    <div className="viewer-stage">
      <div ref={container} className="viewer-canvas" role="region" aria-roledescription="interactive 3D product viewer" tabIndex={0} aria-label="Interactive panoramic jewellery model" aria-describedby={`${descriptionId} ${helpId}`} aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown + - Home R Space" onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const action = viewerKeyAction(event.key);
        if (!action) return;
        event.preventDefault();
        event.stopPropagation();
        if (action === 'toggle') { if (!event.repeat) toggleRotation(); }
        else if (action === 'reset') reset();
        else if (action === 'zoom-in') zoom(.88);
        else if (action === 'zoom-out') zoom(1.12);
        else rotate(action === 'left' ? -.12 : action === 'right' ? .12 : 0, action === 'up' ? -.12 : action === 'down' ? .12 : 0);
      }} />
      <span className="viewer-label">{error ? '3D viewing is unavailable in this browser.' : '360° / CONCEPT MODEL'}</span>
      <div className="viewer-controls">
        <Button variant="ghost" size="icon" disabled={error} aria-pressed={rotating} aria-label={rotating ? 'Pause rotation' : 'Rotate automatically'} title={rotating ? 'Pause rotation (Space)' : 'Rotate automatically (Space)'} onClick={toggleRotation}>{rotating ? <Pause /> : <Play />}</Button>
        <Button variant="ghost" size="icon" disabled={error} aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoom(.88)}><ZoomIn /></Button>
        <Button variant="ghost" size="icon" disabled={error} aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoom(1.12)}><ZoomOut /></Button>
        <Button variant="ghost" size="icon" disabled={error} aria-label="Reset view" title="Reset view (Home or R)" onClick={reset}><RotateCcw /></Button>
      </div>
    </div>
    <p id={descriptionId} className="viewer-description">{productDescriptions[kind]} The illustrative model shows the shape in a {metal}-tone finish.</p>
    <p id={helpId} className="sr-only">Focus the viewer and use arrow keys to rotate, plus or minus to zoom, Home or R to reset, and Space to pause or resume rotation. Drag with one finger to rotate; pinch with two fingers to zoom. Escape closes the viewer.</p>
    <span role="status" aria-live="polite" className="sr-only">{error ? '3D viewing is unavailable. The product description is available below.' : `${rotating ? 'Automatic rotation on' : 'Automatic rotation paused'}. ${metal === 'gold' ? 'Gold' : 'Silver'} finish selected.`}</span>
    <div className="metal-options"><span className="text-xs text-muted-foreground mr-3">Finish</span><Button className="metal-swatch gold" aria-label="Gold finish" title="Gold finish" aria-pressed={metal === 'gold'} onClick={() => changeMetal('gold')} /><Button className="metal-swatch silver" aria-label="Silver finish" title="Silver finish" aria-pressed={metal === 'silver'} onClick={() => changeMetal('silver')} /></div>
  </>;
}
