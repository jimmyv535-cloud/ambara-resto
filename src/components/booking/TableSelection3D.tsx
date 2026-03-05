'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';

export function TableSelection3D({ onSelect }: { onSelect: (tableId: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f8f8);
    
    const camera = new THREE.PerspectiveCamera(75, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.set(0, 10, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    containerRef.current.appendChild(renderer.domElement);

    // Floor
    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.8 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xF2C334, 1, 100);
    pointLight.position.set(5, 10, 5);
    scene.add(pointLight);

    // Tables
    const tables: THREE.Group[] = [];
    const tablePositions = [
      { id: 'T1', pos: [-5, 0, -5] },
      { id: 'T2', pos: [0, 0, -5] },
      { id: 'T3', pos: [5, 0, -5] },
      { id: 'T4', pos: [-5, 0, 0] },
      { id: 'VIP1', pos: [0, 0, 0] },
      { id: 'T5', pos: [5, 0, 0] },
      { id: 'T6', pos: [-5, 0, 5] },
      { id: 'T7', pos: [0, 0, 5] },
      { id: 'T8', pos: [5, 0, 5] },
    ];

    tablePositions.forEach((tp) => {
      const group = new THREE.Group();
      group.name = tp.id;
      
      // Top
      const topGeo = tp.id.startsWith('VIP') ? new THREE.BoxGeometry(3, 0.2, 3) : new THREE.CylinderGeometry(1, 1, 0.2, 32);
      const topMat = new THREE.MeshStandardMaterial({ color: tp.id.startsWith('VIP') ? 0x863F24 : 0xdddddd });
      const top = new THREE.Mesh(topGeo, topMat);
      top.position.y = 1;
      group.add(top);

      // Leg
      const legGeo = new THREE.CylinderGeometry(0.1, 0.1, 1, 8);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x999999 });
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.y = 0.5;
      group.add(leg);

      group.position.set(tp.pos[0], tp.pos[1], tp.pos[2]);
      scene.add(group);
      tables.push(group);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (event: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj.parent && !obj.name) {
          obj = obj.parent;
        }
        if (obj.name) {
          setSelected(obj.name);
          onSelect(obj.name);
          // Highlight
          tables.forEach(t => {
            (t.children[0] as THREE.Mesh).material = new THREE.MeshStandardMaterial({ color: t.name === obj.name ? 0xF2C334 : (t.name.startsWith('VIP') ? 0x863F24 : 0xdddddd) });
          });
        }
      }
    };

    containerRef.current.addEventListener('click', onClick);

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      containerRef.current?.removeEventListener('click', onClick);
      renderer.dispose();
    };
  }, [onSelect]);

  return (
    <div className="relative w-full h-[400px] border border-border rounded-xl overflow-hidden bg-background shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-pointer" />
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm border border-border p-3 rounded-lg text-xs shadow-sm">
        <p className="text-primary font-bold mb-1">Pilihan Meja 3D</p>
        <p className="text-muted-foreground">Klik meja untuk memilih</p>
        {selected && (
          <p className="mt-2 text-foreground">Terpilih: <span className="text-primary font-bold">{selected}</span></p>
        )}
      </div>
      <div className="absolute bottom-4 right-4 flex gap-2">
        <div className="flex items-center gap-2 bg-white/60 p-1 px-2 rounded text-[10px] border border-border">
          <div className="w-3 h-3 bg-primary rounded-full" />
          <span className="text-foreground">VIP</span>
        </div>
        <div className="flex items-center gap-2 bg-white/60 p-1 px-2 rounded text-[10px] border border-border">
          <div className="w-3 h-3 bg-accent rounded-full" />
          <span className="text-foreground">Terpilih</span>
        </div>
      </div>
    </div>
  );
}
