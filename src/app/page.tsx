'use client';

import { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSlider } from '@/components/home/HeroSlider';
import { PhotosphereSection } from '@/components/home/PhotosphereSection';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Utensils, 
  Clock, 
  MapPin, 
  Phone, 
  Instagram, 
  Facebook, 
  Twitter, 
  RefreshCcw, 
  Video, 
  Search, 
  CalendarDays, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { query, collection, orderBy, limit, where } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import Script from 'next/script';

export default function Home() {
  const db = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Menu Items Query
  const menuQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'menuItems'), orderBy('createdAt', 'desc'), limit(6));
  }, [db]);

  const { data: menuItems, isLoading: menuLoading } = useCollection(menuQuery);

  // All Bookings for Calendar & Search
  const bookingsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'bookings'), orderBy('date', 'asc'));
  }, [db]);

  const { data: bookings } = useCollection(bookingsQuery);

  // Identify dates with bookings for calendar indicators
  const bookedDates = useMemo(() => {
    if (!bookings) return [];
    return bookings
      .filter(b => b.date && b.status !== 'Cancelled')
      .map(b => parseISO(b.date));
  }, [bookings]);

  // Search Results
  const searchResults = useMemo(() => {
    if (!bookings || searchQuery.length < 3) return [];
    const lowerQuery = searchQuery.toLowerCase();
    return bookings.filter(b => 
      (b.name?.toLowerCase().includes(lowerQuery)) || 
      (b.phone?.includes(searchQuery))
    ).slice(0, 5);
  }, [bookings, searchQuery]);

  const instaImages = PlaceHolderImages.filter(img => img.id.startsWith('insta-'));

  const getOptimizedMenuImage = (url: string | undefined) => {
    if (!url) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&h=400&auto=format&fit=crop';
    if (url.includes('i.imgur.com')) {
      return url.replace('.png', 'h.png').replace('.jpeg', 'h.jpeg').replace('.jpg', 'h.jpg');
    }
    return url;
  };

  return (
    <main className="min-h-screen">
      <Navbar />
      <HeroSlider />
      
      {/* Features Summary */}
      <section id="tentang" className="py-20 bg-secondary/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12 relative z-10">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-6 border border-primary/30">
              <Utensils className="w-8 h-8 gold-text" />
            </div>
            <h3 className="font-headline text-2xl font-bold mb-4">Menu Premium</h3>
            <p className="text-muted-foreground">Hidangan terbaik yang disiapkan dengan cinta oleh koki berpengalaman kami.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-6 border border-primary/30">
              <Clock className="w-8 h-8 gold-text" />
            </div>
            <h3 className="font-headline text-2xl font-bold mb-4">Layanan Cepat</h3>
            <p className="text-muted-foreground">Kenyamanan Anda adalah prioritas kami, buka setiap hari pukul 11:00 - 23:00 WIB.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-6 border border-primary/30">
              <MapPin className="w-8 h-8 gold-text" />
            </div>
            <h3 className="font-headline text-2xl font-bold mb-4">Lokasi Strategis</h3>
            <p className="text-muted-foreground">Terletak di pusat kota, mudah diakses dengan area parkir luas dan aman.</p>
          </div>
        </div>
      </section>

      <PhotosphereSection />

      {/* Reservation Schedule Section */}
      <section id="jadwal" className="py-24 px-6 bg-secondary/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="gold-text font-bold tracking-widest uppercase text-sm">Informasi Terkini</span>
            <h2 className="font-headline text-4xl md:text-5xl font-bold mt-2">Jadwal & Status Reservasi</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Lihat ketersediaan meja dan cek status pesanan Anda secara mandiri.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Calendar Column */}
            <Card className="border-none shadow-xl overflow-hidden rounded-3xl bg-background">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6 text-primary">
                  <CalendarDays className="w-6 h-6" />
                  <h3 className="font-headline text-2xl font-bold">Kalender Pesanan</h3>
                </div>
                <div className="flex justify-center bg-secondary/20 p-4 rounded-2xl">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="w-full"
                    modifiers={{ booked: bookedDates }}
                    modifiersClassNames={{
                      booked: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-accent after:rounded-full font-bold"
                    }}
                  />
                </div>
                <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-accent rounded-full" />
                    <span>Ada Reservasi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-primary rounded-full" />
                    <span>Terpilih</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Check Column */}
            <div className="space-y-8">
              <Card className="border-none shadow-xl rounded-3xl bg-background overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6 text-primary">
                    <Search className="w-6 h-6" />
                    <h3 className="font-headline text-2xl font-bold">Cek Status Pesanan</h3>
                  </div>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Masukkan nama atau nomor WhatsApp yang Anda daftarkan saat melakukan reservasi.
                    </p>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input 
                        placeholder="Cari Nama atau Nomor WhatsApp..." 
                        className="pl-12 h-14 rounded-full border-secondary bg-secondary/30 focus:bg-background transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    {searchQuery.length > 0 && searchQuery.length < 3 && (
                      <p className="text-xs text-center text-muted-foreground">Ketik minimal 3 karakter untuk mencari...</p>
                    )}
                    
                    {searchQuery.length >= 3 && searchResults.length === 0 && (
                      <div className="text-center py-8 bg-secondary/20 rounded-2xl border-2 border-dashed border-border">
                        <AlertCircle className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground font-medium">Data tidak ditemukan.</p>
                      </div>
                    )}

                    {searchResults.map((result: any) => (
                      <div 
                        key={result.id} 
                        className="flex items-center justify-between p-4 bg-secondary/20 rounded-2xl border border-transparent hover:border-accent/30 transition-all animate-in fade-in slide-in-from-bottom-2"
                      >
                        <div className="flex gap-4 items-center">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                            <Clock className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm">{result.name}</h4>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                              {format(parseISO(result.date), 'dd MMM yyyy')} • {result.time} WIB
                            </p>
                          </div>
                        </div>
                        <Badge className={cn(
                          "rounded-full px-4 py-1 text-[10px] font-bold uppercase",
                          result.status === 'Confirmed' ? "bg-green-100 text-green-700 hover:bg-green-100" : 
                          result.status === 'Cancelled' ? "bg-red-100 text-red-700 hover:bg-red-100" : 
                          "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                        )}>
                          {result.status === 'Confirmed' ? 'Terkonfirmasi' : 
                           result.status === 'Cancelled' ? 'Dibatalkan' : 'Menunggu'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">Butuh bantuan reservasi?</h4>
                    <p className="text-sm text-muted-foreground mb-4">Tim kami siap membantu Anda melakukan pemesanan meja secara langsung melalui WhatsApp.</p>
                    <Button asChild variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-white transition-all">
                      <Link href="https://wa.me/6285117218122" target="_blank">Hubungi WhatsApp</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Highlight */}
      <section id="menu" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
            <div>
              <span className="gold-text font-bold tracking-widest uppercase text-sm">Kuliner Unggulan</span>
              <h2 className="font-headline text-5xl font-bold mt-2">Menu Pilihan Kami</h2>
            </div>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {menuLoading ? (
              <div className="col-span-full py-20 text-center flex flex-col items-center gap-4">
                <RefreshCcw className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground font-headline text-xl">Menyiapkan hidangan lezat...</p>
              </div>
            ) : menuItems && menuItems.length > 0 ? (
              menuItems.map((item: any) => (
                <div key={item.id} className="group rounded-2xl bg-secondary/50 border border-white/5 hover:border-accent/50 transition-all duration-300 overflow-hidden flex flex-col shadow-sm">
                  <div className="relative h-64 w-full">
                    <Image 
                      src={getOptimizedMenuImage(item.imageUrl)} 
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-8">
                    <h4 className="font-headline text-2xl font-bold mb-3">{item.name}</h4>
                    <p className="text-muted-foreground font-light leading-relaxed line-clamp-3">{item.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                <p className="text-muted-foreground font-headline text-xl italic">Silakan kunjungi restoran kami untuk melihat menu lengkap hari ini.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Instagram Section */}
      <section className="py-24 px-6 bg-secondary/10 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="gold-text font-bold tracking-widest uppercase text-sm">Ikuti Perjalanan Kami</span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold mt-2 flex items-center justify-center gap-4">
              <Instagram className="w-8 h-8 md:w-10 md:h-10 text-primary" /> @ambara.resto
            </h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">Temukan inspirasi kuliner harian dan momen hangat kami di Instagram resmi Ambara Resto.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {instaImages.map((img) => (
              <Link 
                key={img.id}
                href="https://www.instagram.com/ambara.resto/?hl=id" 
                target="_blank"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-border shadow-md"
              >
                <Image 
                  src={img.imageUrl} 
                  alt={img.description}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  data-ai-hint={img.imageHint}
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Instagram className="w-8 h-8 text-white drop-shadow-lg" />
                </div>
              </Link>
            ))}
          </div>
          
          <div className="flex justify-center">
            <Button asChild className="rounded-full btn-primary px-10 h-14 font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-105">
              <Link href="https://www.instagram.com/ambara.resto/?hl=id" target="_blank" className="flex items-center gap-3">
                <Instagram className="w-6 h-6" /> Kunjungi Instagram Kami
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* TikTok Section */}
      <section className="py-24 px-6 bg-background overflow-hidden border-t border-border/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="gold-text font-bold tracking-widest uppercase text-sm">Update Terkini</span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold mt-2 flex items-center justify-center gap-4">
              <Video className="w-8 h-8 md:w-10 md:h-10 text-primary" /> Ikuti Kami di TikTok
            </h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">Lihat suasana seru dan menu terbaru kami melalui video singkat di TikTok.</p>
          </div>
          
          <div className="flex justify-center w-full px-2">
            <div className="w-full max-w-full sm:max-w-[605px] lg:max-w-[800px] bg-card rounded-3xl overflow-hidden shadow-2xl border border-border p-2 md:p-6 transition-all hover:shadow-accent/10 duration-500 min-h-[580px] flex items-center justify-center">
              <div className="w-full">
                <blockquote 
                  className="tiktok-embed w-full m-0" 
                  cite="https://www.tiktok.com/@ambara.resto" 
                  data-unique-id="ambara.resto" 
                  data-embed-from="embed_page" 
                  data-embed-type="creator"
                  style={{ minWidth: '325px', width: '100%', minHeight: '580px' }}
                >
                  <section className="flex flex-col items-center justify-center py-20 w-full h-full">
                    <Link target="_blank" href="https://www.tiktok.com/@ambara.resto?refer=embed" className="hover:text-primary transition-colors font-bold flex flex-col items-center gap-6">
                      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center shadow-inner">
                        <RefreshCcw className="w-8 h-8 animate-spin text-primary" />
                      </div>
                      <div className="text-center">
                        <span className="text-foreground font-headline text-lg block mb-1">Menghubungkan ke TikTok...</span>
                        <span className="text-muted-foreground text-xs uppercase tracking-widest">@ambara.resto</span>
                      </div>
                    </Link>
                  </section>
                </blockquote>
              </div>
              <Script async src="https://www.tiktok.com/embed.js" strategy="afterInteractive" />
            </div>
          </div>
        </div>
      </section>

      {/* Lokasi Section */}
      <section id="lokasi" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="gold-text font-bold tracking-widest uppercase text-sm">Temukan Kami</span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold mt-2">Lokasi Restoran</h2>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-border h-[400px] md:h-[500px] w-full bg-muted">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.0858318152273!2d109.2341565!3d-7.3442583!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6ff500079e763b%3A0x5918aa98f66a9569!2sAmbara%20Resto!5e0!3m2!1sid!2sid!4v1772768957652!5m2!1sid!2sid" 
              className="w-full h-full"
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary/20 pt-20 pb-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 mb-20">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Utensils className="w-6 h-6 gold-text" />
              <span className="font-headline text-2xl font-bold gold-text">Ambara Resto</span>
            </div>
            <p className="text-muted-foreground max-sm mb-8 leading-relaxed">
              Membangun kenangan indah melalui hidangan lezat dan suasana yang tak terlupakan sejak tahun 2024.
            </p>
            <div className="flex gap-4">
              <Link href="https://www.instagram.com/ambara.resto/?hl=id" target="_blank" className="p-3 bg-secondary rounded-full hover:bg-accent hover:text-background transition-colors"><Instagram className="w-5 h-5" /></Link>
              <Link href="#" className="p-3 bg-secondary rounded-full hover:bg-accent hover:text-background transition-colors"><Facebook className="w-5 h-5" /></Link>
              <Link href="#" className="p-3 bg-secondary rounded-full hover:bg-accent hover:text-background transition-colors"><Twitter className="w-5 h-5" /></Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-white uppercase text-sm tracking-widest">Informasi</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><Link href="#tentang" className="hover:text-accent">Tentang Kami</Link></li>
              <li><Link href="#menu" className="hover:text-accent">Menu Kami</Link></li>
              <li><Link href="/booking" className="hover:text-accent">Reservasi</Link></li>
              <li><Link href="/staff/login" className="hover:text-accent">Login Staf</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-white uppercase text-sm tracking-widest">Kontak</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li className="flex items-center gap-3"><Phone className="w-4 h-4 gold-text" /> +62 851 1721 8122</li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 gold-text mt-1 shrink-0" /> 
                <span>Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151</span>
              </li>
              <li className="flex items-center gap-3"><Clock className="w-4 h-4 gold-text" /> 11:00 - 23:00 WIB</li>
            </ul>
          </div>
        </div>
        <div className="text-center text-muted-foreground text-sm border-t border-white/5 pt-10">
          &copy; 2024 Ambara Resto. Hak Cipta Dilindungi.
        </div>
      </footer>

      <ChatWidget />
    </main>
  );
}
