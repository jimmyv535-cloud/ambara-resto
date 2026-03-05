
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const slides = [
  {
    image: PlaceHolderImages.find(img => img.id === 'hero-1')?.imageUrl || null,
    title: 'Kemewahan Dalam Setiap Sajian',
    description: 'Nikmati perpaduan rasa autentik dan internasional dalam suasana yang elegan.',
  },
  {
    image: PlaceHolderImages.find(img => img.id === 'hero-2')?.imageUrl || null,
    title: 'Momen Istimewa Menanti Anda',
    description: 'Tempat sempurna untuk makan malam romantis maupun pertemuan keluarga hangat.',
  },
  {
    image: PlaceHolderImages.find(img => img.id === 'hero-3')?.imageUrl || null,
    title: 'Cita Rasa Tak Terlupakan',
    description: 'Bahan-bahan pilihan diolah oleh koki profesional untuk kepuasan kuliner Anda.',
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === current ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="absolute inset-0 bg-black/50 z-10" />
          {slide.image && (
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              priority={index === 0}
              data-ai-hint="restaurant dining"
            />
          )}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
            <h1 className="font-headline text-5xl md:text-7xl font-bold mb-6 text-white max-w-4xl leading-tight">
              {slide.title}
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-10 max-w-2xl font-light">
              {slide.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/booking">
                <Button size="lg" className="btn-accent h-14 px-10 text-lg rounded-full">
                  Pesan Meja Sekarang
                </Button>
              </Link>
              <Link href="#menu">
                <Button size="lg" variant="outline" className="h-14 px-10 text-lg rounded-full border-white text-white hover:bg-white hover:text-background">
                  Lihat Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <button
        onClick={prev}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
      >
        <ChevronLeft className="w-8 h-8" />
      </button>
      <button
        onClick={next}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
      >
        <ChevronRight className="w-8 h-8" />
      </button>

      {/* Progress Dots */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-3">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-3 h-3 rounded-full transition-all ${
              i === current ? 'bg-[#F2C334] w-8' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
