'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Loader2, Move } from 'lucide-react';

export function PhotosphereSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const imageUrl = "https://lh3.googleusercontent.com/gps-cs-s/AHVAwermfVT8WvP0cGJzgGOSGIefh-30VTDCEzuDaMwj9AkMMkz7IHNj7-JeLGqG8CUS44W_yQxnYYMcYt_QgGbRnkol9XmLaMOFC-LGzByAWy8VC06h7zqj3meww2R0r4kIoVlNB17dnHgBS1oz=w1200-h600-k-no";

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Sphere setup
    const geometry = new THREE.SphereGeometry(500, 60, 40);
    // Invert the sphere so we are inside
    geometry.scale(-1, 1, 1);

    const loader = new THREE.TextureLoader();
    loader.load(imageUrl, (texture) => {
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const sphere = new THREE.Mesh(geometry, material);
      scene.add(sphere);
      setIsLoading(false);
    });

    // Interaction variables
    let isUserInteracting = false;
    let onPointerDownPointerX = 0;
    let onPointerDownPointerY = 0;
    let onPointerDownLon = 0;
    let onPointerDownLat = 0;
    let lon = 0;
    let lat = 0;
    let phi = 0;
    let theta = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.isPrimary === false) return;
      isUserInteracting = true;
      onPointerDownPointerX = event.clientX;
      onPointerDownPointerY = event.clientY;
      onPointerDownLon = lon;
      onPointerDownLat = lat;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.isPrimary === false) return;
      if (isUserInteracting === true) {
        lon = (onPointerDownPointerX - event.clientX) * 0.1 + onPointerDownLon;
        lat = (event.clientY - onPointerDownPointerY) * 0.1 + onPointerDownLat;
      }
    };

    const onPointerUp = () => {
      isUserInteracting = false;
    };

    const onWheel = (event: WheelEvent) => {
      const fov = camera.fov + event.deltaY * 0.05;
      camera.fov = THREE.MathUtils.clamp(fov, 10, 75);
      camera.updateProjectionMatrix();
    };

    containerRef.current.addEventListener('pointerdown', onPointerDown);
    containerRef.current.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    containerRef.current.addEventListener('wheel', onWheel);

    const animate = () => {
      requestAnimationFrame(animate);

      if (!isUserInteracting) {
        lon += 0.05; // Auto-rotation
      }

      lat = Math.max(-85, Math.min(85, lat));
      phi = THREE.MathUtils.degToRad(90 - lat);
      theta = THREE.MathUtils.degToRad(lon);

      const x = 500 * Math.sin(phi) * Math.cos(theta);
      const y = 500 * Math.cos(phi);
      const z = 500 * Math.sin(phi) * Math.sin(theta);

      camera.lookAt(x, y, z);
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', onPointerUp);
      containerRef.current?.removeEventListener('pointerdown', onPointerDown);
      containerRef.current?.removeEventListener('pointermove', onPointerMove);
      containerRef.current?.removeEventListener('wheel', onWheel);
      renderer.dispose();
      geometry.dispose();
    };
  }, []);

  return (
    <section className="py-16 md:py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-headline text-3xl md:text-5xl font-bold mb-4 md:text-primary">Selamat Datang di Ambara Resto</h2>
        <p className="text-muted-foreground text-base md:text-lg mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed">
          Kami mengundang Anda untuk merasakan perpaduan harmoni rasa dan kenyamanan suasana. 
          Ambara Resto hadir untuk menghadirkan pengalaman kuliner yang melampaui sekadar hidangan biasa, 
          disajikan dengan penuh ketulusan di tengah interior yang tradisional modern dan hangat.
        </p>
        
        <div className="relative aspect-[4/5] sm:aspect-video md:aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-2xl group border border-border bg-muted">
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 backdrop-blur-sm z-20">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-sm font-medium text-muted-foreground">Memuat Tampilan Interaktif...</p>
            </div>
          )}

          <div className="absolute top-4 right-4 md:top-6 md:right-6 z-10">
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md text-white px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-white/20">
              <Move className="w-3 h-3 md:w-4 md:h-4 text-accent" />
              <span className="text-[10px] md:text-xs font-medium uppercase tracking-wider">Geser untuk Memutar</span>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center pb-6 md:pb-10 pointer-events-none px-4">
            <span className="text-white text-[10px] sm:text-xs md:text-sm font-medium tracking-widest uppercase bg-primary/40 backdrop-blur-sm px-4 py-2 md:px-6 md:py-2 rounded-full border border-white/20 text-center">
              Sentuhan Tradisional & Modern 360°
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
