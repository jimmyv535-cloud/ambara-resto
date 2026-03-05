
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function PhotosphereSection() {
  const photo = PlaceHolderImages.find(img => img.id === 'photosphere');

  return (
    <section className="py-20 px-6 bg-secondary/20">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-headline text-4xl md:text-5xl font-bold mb-6 text-primary">Rasakan Atmosfer Kami</h2>
        <p className="text-muted-foreground text-lg mb-12 max-w-2xl mx-auto">
          Ambara Resto dirancang untuk memberikan kenyamanan maksimal bagi setiap tamu kami dengan desain interior yang modern dan hangat.
        </p>
        
        <div className="relative aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-2xl group border border-border bg-muted">
          {photo?.imageUrl ? (
            <Image
              src={photo.imageUrl}
              alt="Ambara Resto Photosphere"
              fill
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
              data-ai-hint="restaurant atmosphere"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              Memuat visual interior...
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end justify-center pb-10">
            <span className="text-white font-medium tracking-widest uppercase bg-primary/40 backdrop-blur-sm px-6 py-2 rounded-full border border-white/20">Elegansi & Kenyamanan</span>
          </div>
        </div>
      </div>
    </section>
  );
}
