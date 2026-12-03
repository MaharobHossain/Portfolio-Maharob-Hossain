import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { cn } from '../../utils/cn';

interface ThreeSceneCanvasProps {
  className?: string;
  accentColor?: string;
  showMesh?: boolean;
}

export function ThreeSceneCanvas({
  className,
  accentColor = '#ff5a1f',
  showMesh = true,
}: ThreeSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = isMobile ? 7.2 : 6;

    // 3D Particle Starfield
    const particleCount = isMobile ? 160 : 340;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }

    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      color: new THREE.Color(accentColor),
      size: isMobile ? 0.045 : 0.035,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    // Optional sculptural 3D wireframe polyhedron + inner ring
    let meshGroup: THREE.Group | null = null;
    let knotGeometry: THREE.TorusKnotGeometry | null = null;
    let knotMaterial: THREE.MeshBasicMaterial | null = null;
    let icoGeometry: THREE.IcosahedronGeometry | null = null;
    let icoMaterial: THREE.MeshBasicMaterial | null = null;

    if (showMesh) {
      meshGroup = new THREE.Group();
      meshGroup.position.set(isMobile ? 0 : 2.1, isMobile ? 0.2 : 0, -0.8);

      knotGeometry = new THREE.TorusKnotGeometry(isMobile ? 1.05 : 1.35, 0.28, 72, 12);
      knotMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffffff'),
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      const knotMesh = new THREE.Mesh(knotGeometry, knotMaterial);

      icoGeometry = new THREE.IcosahedronGeometry(isMobile ? 1.55 : 2.0, 1);
      icoMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(accentColor),
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      });
      const icoMesh = new THREE.Mesh(icoGeometry, icoMaterial);

      meshGroup.add(knotMesh);
      meshGroup.add(icoMesh);
      scene.add(meshGroup);
    }

    let pointerX = 0;
    let pointerY = 0;
    let scrollFactor = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollFactor = window.scrollY / maxScroll;
    };

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        particles.rotation.y = elapsed * 0.03 + pointerX * 0.14;
        particles.rotation.x = pointerY * 0.09 + scrollFactor * 0.5;

        if (meshGroup) {
          meshGroup.rotation.y = elapsed * 0.14 + pointerX * 0.35 + scrollFactor * 2.2;
          meshGroup.rotation.x = elapsed * 0.08 - pointerY * 0.25;
          meshGroup.position.y = Math.sin(elapsed * 0.7) * 0.16 - scrollFactor * 0.4;
        }
      }

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      knotGeometry?.dispose();
      knotMaterial?.dispose();
      icoGeometry?.dispose();
      icoMaterial?.dispose();
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentColor, showMesh]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    />
  );
}
