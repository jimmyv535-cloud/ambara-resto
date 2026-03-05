
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, X, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Tentang Kami', href: '#tentang' },
    { name: 'Menu', href: '#menu' },
    { name: 'Lokasi', href: '#lokasi' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-background/90 backdrop-blur-md shadow-lg py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-primary rounded-lg group-hover:bg-accent transition-colors duration-300">
            <UtensilsCrossed className="w-6 h-6 text-white group-hover:text-background" />
          </div>
          <span className="font-headline text-2xl font-bold tracking-tight gold-text">Ambara Resto</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="text-sm font-medium hover:text-accent transition-colors duration-200"
            >
              {link.name}
            </Link>
          ))}
          <div className="flex items-center gap-4">
            <Link href="/booking">
              <Button className="btn-accent rounded-full px-6">Reservasi Sekarang</Button>
            </Link>
            <Link href="/staff/login">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">Staf</Button>
            </Link>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-foreground p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-t border-border p-6 flex flex-col gap-4 animate-in slide-in-from-top-4">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="text-lg font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <hr className="border-border" />
          <Link href="/booking" onClick={() => setIsMobileMenuOpen(false)}>
            <Button className="w-full btn-accent">Reservasi Sekarang</Button>
          </Link>
          <Link href="/staff/login" onClick={() => setIsMobileMenuOpen(false)}>
            <Button variant="outline" className="w-full">Login Staf</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
