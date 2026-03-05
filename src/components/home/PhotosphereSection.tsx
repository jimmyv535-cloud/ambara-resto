
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function PhotosphereSection() {
  const photo = PlaceHolderImages.find(img => img.id === 'photosphere');

  return (
    <section className="py-20 px-6 bg-[#1F1B1A]">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-headline text-4xl md:text-5xl font-bold mb-6 gold-text">Rasakan Atmosfer Kami</h2>
        <p className="text-muted-foreground text-lg mb-12 max-w-2xl mx-auto">
          Ambara Resto dirancang untuk memberikan kenyamanan maksimal bagi setiap tamu kami.
        </p>
        
        <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden shadow-2xl group border border-white/5">
          <Image
            src={photo?.imageUrl || ''}
            alt="Ambara Resto Photosphere"
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            data-ai-hint="restaurant atmosphere"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center pb-10">
            <span className="text-white font-medium tracking-widest uppercase">Elegansi & Kenyamanan</span>
          </div>
        </div>
      </div>
    </section>
  );
}
