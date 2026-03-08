
'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

const slides = [
  {
    image: 'https://i.imgur.com/eHXLoN0.png',
    title: 'Kemewahan Dalam Setiap Sajian',
    description: 'Nikmati perpaduan rasa autentik dan internasional dalam suasana yang elegan.',
  },
  {
    image: 'https://i.imgur.com/FrUykIY.png',
    title: 'Momen Istimewa Menanti Anda',
    description: 'Tempat sempurna untuk makan malam romantis maupun pertemuan keluarga hangat.',
  },
  {
    image: 'https://i.imgur.com/5Nwce9w.png',
    title: 'Cita Rasa Tak Terlupakan',
    description: 'Bahan-bahan pilihan diolah oleh koki profesional untuk kepuasan kuliner Anda.',
  },
];

export function HeroSlider() {
  const db = useFirestore();
  const [current, setCurrent] = useState(0);

  // Fetch Booking Configuration for visibility control
  const configRef = useMemo(() => doc(db, 'settings', 'booking'), [db]);
  const { data: bookingConfig } = useDoc(configRef);
  const hideReservationButtons = bookingConfig?.hideReservationButtons ?? false;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-muted">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === current ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="absolute inset-0 bg-black/40 z-10" />
          {slide.image && (
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              priority={index === 0}
            />
          )}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
            <h1 className="font-headline text-5xl md:text-7xl font-bold mb-6 text-white max-w-4xl leading-tight drop-shadow-lg">
              {slide.title}
            </h1>
            <p className="text-xl md:text-2xl text-white/95 mb-10 max-w-2xl font-light drop-shadow-md">
              {slide.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              {!hideReservationButtons && (
                <Link href="/booking">
                  <Button size="lg" className="btn-accent h-14 px-10 text-lg rounded-full">
                    Pesan Meja Sekarang
                  </Button>
                </Link>
              )}
              <Link href="#menu">
                <Button 
                  size="lg" 
                  className="h-14 px-10 text-lg rounded-full bg-white text-primary hover:bg-white/90 transition-all border-none shadow-lg font-bold"
                >
                  Lihat Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Buttons - Repositioned for Mobile */}
      <button
        onClick={prev}
        className="absolute left-4 md:left-6 top-[22%] md:top-1/2 md:-translate-y-1/2 z-30 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
      >
        <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 md:right-6 top-[22%] md:top-1/2 md:-translate-y-1/2 z-30 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
      >
        <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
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
