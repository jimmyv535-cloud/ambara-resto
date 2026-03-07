'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE_LIB from 'three';
import { Loader2, Move, Smartphone, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function PhotosphereSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const { toast } = useToast();
  
  const imageUrl = "https://lh3.googleusercontent.com/gps-cs-s/AHVAwermfVT8WvP0cGJzgGOSGIefh-30VTDCEzuDaMwj9AkMMkz7IHNj7-JeLGqG8CUS44W_yQxnYYMcYt_QgGbRnkol9XmLaMOFC-LGzByAWy8VC06h7zqj3meww2R0r4kIoVlNB17dnHgBS1oz=w1200-h600-k-no";

  useEffect(() => {
    // PWA Installation Logic
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE_LIB.Scene();
    const camera = new THREE_LIB.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE_LIB.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    const geometry = new THREE_LIB.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const loader = new THREE_LIB.TextureLoader();
    loader.load(imageUrl, (texture) => {
      const material = new THREE_LIB.MeshBasicMaterial({ map: texture });
      const sphere = new THREE_LIB.Mesh(geometry, material);
      scene.add(sphere);
      setIsLoading(false);
    });

    let isUserInteracting = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lon = 0;
    let lat = 0;
    let phi = 0;
    let theta = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.isPrimary === false) return;
      isUserInteracting = true;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.isPrimary === false) return;
      if (isUserInteracting === true) {
        const dX = event.clientX - lastPointerX;
        const dY = event.clientY - lastPointerY;
        
        lon -= dX * 0.1;
        lat += dY * 0.1;
        
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
      }
    };

    const onPointerUp = () => {
      isUserInteracting = false;
    };

    const onWheel = (event: WheelEvent) => {
      const fov = camera.fov + event.deltaY * 0.05;
      camera.fov = THREE_LIB.MathUtils.clamp(fov, 10, 75);
      camera.updateProjectionMatrix();
    };

    containerRef.current.addEventListener('pointerdown', onPointerDown);
    containerRef.current.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    containerRef.current.addEventListener('wheel', onWheel);

    const animate = () => {
      requestAnimationFrame(animate);
      lon += 0.05;
      lat = Math.max(-85, Math.min(85, lat));
      phi = THREE_LIB.MathUtils.degToRad(90 - lat);
      theta = THREE_LIB.MathUtils.degToRad(lon);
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
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      containerRef.current?.removeEventListener('pointerdown', onPointerDown);
      containerRef.current?.removeEventListener('pointermove', onPointerMove);
      containerRef.current?.removeEventListener('wheel', onWheel);
      renderer.dispose();
      geometry.dispose();
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      toast({
        title: "Aplikasi Ambara",
        description: "Aplikasi sudah terpasang atau browser Anda tidak mendukung fitur ini.",
      });
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      setDeferredPrompt(null);
    } else {
      console.log('User dismissed the install prompt');
    }
  };

  return (
    <section className="py-16 md:py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto text-center">
        {/* Banner Promosi Aplikasi */}
        <div className="mb-12 flex flex-col items-center gap-6">
          <p className="text-orange-600 font-black text-2xl md:text-4xl animate-pulse drop-shadow-sm">
            Dapatkan harga khusus untuk setiap booking melalui Aplikasi.
          </p>
          <Button 
            onClick={handleInstallClick}
            className="btn-accent rounded-full px-12 h-16 font-bold text-xl shadow-2xl shadow-accent/30 transition-all hover:scale-105 border-none"
          >
            <Download className="w-6 h-6 mr-3" /> Simpan ke Perangkat Anda
          </Button>
        </div>

        <h2 className="font-headline text-3xl md:text-5xl font-bold mb-4 text-primary">Selamat Datang di Ambara Resto</h2>
        <p className="text-muted-foreground text-sm md:text-lg mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed px-4">
          Rasakan harmoni rasa dan kenyamanan suasana dalam tampilan interaktif kami.
        </p>
        
        <div className="relative aspect-[3/4] sm:aspect-video md:aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-2xl group border border-border bg-muted max-h-[70vh]">
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 backdrop-blur-sm z-20">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-sm font-medium text-muted-foreground">Memuat Tampilan Interaktif...</p>
            </div>
          )}

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 md:top-6 md:right-6 md:left-auto md:translate-x-0">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full border border-white/20 whitespace-nowrap">
              <Move className="w-4 h-4 text-accent" />
              <span className="text-[10px] md:text-xs font-medium uppercase tracking-wider">Klik Untuk Memutar</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}