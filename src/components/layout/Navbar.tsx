
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

export function Navbar() {
  const pathname = usePathname();
  const db = useFirestore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isHomePage = pathname === '/';

  // Fetch Booking Configuration for visibility control
  const configRef = useMemo(() => doc(db, 'settings', 'booking'), [db]);
  const { data: bookingConfig } = useDoc(configRef);
  const hideReservationButtons = bookingConfig?.hideReservationButtons ?? false;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Tentang Kami', href: '/#tentang' },
    { name: 'Jadwal', href: '/#jadwal' },
    { name: 'Menu', href: '/#menu' },
    { name: 'Lokasi', href: '/#lokasi' },
  ];

  const shouldHaveBackground = isScrolled || !isHomePage;

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      shouldHaveBackground ? "bg-white shadow-md py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 overflow-hidden rounded-lg">
            <Image 
              src="https://i.imgur.com/x6SPOOI.png" 
              alt="Ambara Resto Logo" 
              fill
              className="object-contain"
            />
          </div>
          <span className="font-headline text-2xl font-bold tracking-tight gold-text">Ambara Resto</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className={cn(
                "text-sm font-medium hover:text-accent transition-colors duration-200",
                shouldHaveBackground ? "text-foreground" : "text-white drop-shadow-md"
              )}
            >
              {link.name}
            </Link>
          ))}
          <div className="flex items-center gap-4">
            {!hideReservationButtons && (
              <Link href="/booking">
                <Button className="btn-accent rounded-full px-6">Reservasi Sekarang</Button>
              </Link>
            )}
            <Link href="/staff/login">
              <Button variant="ghost" className={cn(
                "transition-colors",
                shouldHaveBackground ? "text-muted-foreground hover:text-foreground" : "text-white/90 hover:text-white drop-shadow-md"
              )}>Staf</Button>
            </Link>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className={cn(
            "md:hidden p-2 rounded-md",
            shouldHaveBackground ? "text-foreground" : "text-white"
          )}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-border p-6 flex flex-col gap-4 animate-in slide-in-from-top-4 shadow-xl text-foreground">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="text-lg font-medium hover:text-accent"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <hr className="border-border" />
          {!hideReservationButtons && (
            <Link href="/booking" onClick={() => setIsMobileMenuOpen(false)}>
              <Button className="w-full btn-accent">Reservasi Sekarang</Button>
            </Link>
          )}
          <Link href="/staff/login" onClick={() => setIsMobileMenuOpen(false)}>
            <Button variant="outline" className="w-full">Login Staf</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
