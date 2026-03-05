'use client';

import Image from 'next/image';

export function PhotosphereSection() {
  const imageUrl = "https://lh3.googleusercontent.com/gps-cs-s/AHVAwermfVT8WvP0cGJzgGOSGIefh-30VTDCEzuDaMwj9AkMMkz7IHNj7-JeLGqG8CUS44W_yQxnYYMcYt_QgGbRnkol9XmLaMOFC-LGzByAWy8VC06h7zqj3meww2R0r4kIoVlNB17dnHgBS1oz=w1200-h600-k-no";

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="font-headline text-4xl md:text-5xl font-bold mb-6 text-primary">Rasakan Atmosfer Kami</h2>
        <p className="text-muted-foreground text-lg mb-12 max-w-2xl mx-auto">
          Ambara Resto dirancang untuk memberikan kenyamanan maksimal bagi setiap tamu kami dengan desain interior yang modern dan hangat.
        </p>
        
        <div className="relative aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-2xl group border border-border bg-muted">
          <Image
            src={imageUrl}
            alt="Ambara Resto Atmosphere"
            fill
            className="object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end justify-center pb-10">
            <span className="text-white font-medium tracking-widest uppercase bg-primary/40 backdrop-blur-sm px-6 py-2 rounded-full border border-white/20">Elegansi & Kenyamanan</span>
          </div>
        </div>
      </div>
    </section>
  );
}