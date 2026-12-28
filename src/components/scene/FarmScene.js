import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@mui/material';
import ReplayIcon from '@mui/icons-material/Replay';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import * as THREE from 'three';
import createFarm from './farmModel';
import createFarmRenderer from './farmRenderer';

const homeView = { orbit: .57, elevation: .47 };

export default function FarmScene({ onDragChange }) {
  const mount = useRef(null);
  const draw = useRef(null);
  const drag = useRef(null);
  const angles = useRef({ ...homeView });
  const [mode, setMode] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const container = mount.current;
    const scene = new THREE.Scene();
    const farm = createFarm();
    scene.add(farm);
    scene.add(new THREE.HemisphereLight('#fff5da', '#699797', 1.95));
    const sunlight = new THREE.DirectionalLight('#fff3d3', 2.55);
    sunlight.position.set(-3.7, 7.3, 5.4);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    Object.assign(sunlight.shadow.camera, { left: -6.4, right: 6.4, top: 6.4, bottom: -6.4, far: 22 });
    sunlight.shadow.normalBias = .035;
    scene.add(sunlight);
    const camera = new THREE.OrthographicCamera(-5, 5, 4, -4, .1, 50);
    let renderer;
    let observer;
    let frame;

    function contextLost() {
      if (frame) cancelAnimationFrame(frame);
      draw.current = null;
      setMode(null);
    }

    try {
      renderer = createFarmRenderer(scene, farm);
      renderer.canvas.setAttribute('aria-hidden', 'true');
      renderer.canvas.addEventListener('webglcontextlost', contextLost);
      container.appendChild(renderer.canvas);
      draw.current = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const { orbit, elevation } = angles.current;
          const distance = 15;
          camera.position.set(
            Math.sin(orbit) * Math.cos(elevation) * distance,
            Math.sin(elevation) * distance,
            Math.cos(orbit) * Math.cos(elevation) * distance,
          );
          camera.lookAt(0, .26, 0);
          renderer.render(camera);
        });
      };
      observer = new ResizeObserver(() => {
        const { width, height } = container.getBoundingClientRect();
        if (!width || !height) return;
        const aspect = width / height;
        const verticalSpan = Math.max(7.65, 10.8 / aspect);
        camera.left = -verticalSpan * aspect / 2;
        camera.right = -camera.left;
        camera.top = verticalSpan / 2;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        renderer.resize(width, height);
        draw.current?.();
      });
      observer.observe(container);
      setMode(renderer.mode);
    } catch {
      setMode(null);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      draw.current = null;
      if (renderer) {
        renderer.canvas.removeEventListener('webglcontextlost', contextLost);
        renderer.canvas.remove();
        renderer.dispose();
      }
      const resources = new Set();
      farm.traverse((part) => {
        if (!part.isMesh) return;
        resources.add(part.geometry);
        resources.add(part.material);
      });
      for (const resource of resources) resource.dispose();
      sunlight.shadow.dispose();
    };
  }, []);

  function updateView(orbit, elevation) {
    angles.current = { orbit, elevation: THREE.MathUtils.clamp(elevation, .24, 1.04) };
    draw.current?.();
  }

  function startDrag(event) {
    if (!mode || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    onDragChange(true);
  }

  function moveDrag(event) {
    const previous = drag.current;
    if (previous?.id !== event.pointerId) return;
    updateView(
      angles.current.orbit - (event.clientX - previous.x) * .009,
      angles.current.elevation + (event.clientY - previous.y) * .005,
    );
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endDrag() {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    onDragChange(false);
  }

  return (
    <figure className="fm-farm-scene">
      <div className="fm-scene-stage" data-renderer={mode || 'photo'} data-dragging={dragging}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        {!mode && (
          <img className="fm-scene-fallback" src="/images/marketplace-hero.webp" alt="A cow and calf in pasture" />
        )}
        <div className="fm-scene-canvas" ref={mount} role={mode ? 'img' : undefined}
          aria-label={mode ? 'Interactive 3D farm with cattle, a barn, trees and a fenced pasture' : undefined} />
      </div>
      {mode && (
        <figcaption className="fm-scene-tools">
          <span>Drag to explore the farm</span>
          <div className="fm-scene-controls" role="group" aria-label="Farm view controls">
            <IconButton aria-label="Rotate farm left" onClick={() => updateView(angles.current.orbit + Math.PI / 6, angles.current.elevation)}>
              <ChevronLeftIcon />
            </IconButton>
            <IconButton aria-label="Rotate farm right" onClick={() => updateView(angles.current.orbit - Math.PI / 6, angles.current.elevation)}>
              <ChevronRightIcon />
            </IconButton>
            <IconButton aria-label="Reset farm view" onClick={() => updateView(homeView.orbit, homeView.elevation)}>
              <ReplayIcon fontSize="small" />
            </IconButton>
          </div>
        </figcaption>
      )}
    </figure>
  );
}
