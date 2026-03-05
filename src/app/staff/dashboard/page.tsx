
'use client';

import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UtensilsCrossed, Calendar as CalendarIcon, Clock, Users, Table as TableIcon, LayoutDashboard, LogOut, Search, Bell } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const mockBookings = [
  { id: 1, name: 'Budi Santoso', table: 'T2', guests: 2, time: '19:00', status: 'Confirmed' },
  { id: 2, name: 'Ani Wijaya', table: 'VIP1', guests: 4, time: '20:00', status: 'Pending' },
  { id: 3, name: 'Siti Aminah', table: 'T5', guests: 6, time: '18:30', status: 'Confirmed' },
];

export default function StaffDashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="min-h-screen bg-[#1F1B1A] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 hidden md:flex flex-col p-6 space-y-8">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="w-6 h-6 gold-text" />
          <span className="font-headline text-xl font-bold text-white">Ambara Panel</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link href="#" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl">
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="#" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-colors">
            <CalendarIcon className="w-5 h-5" />
            <span>Reservasi</span>
          </Link>
          <Link href="#" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-colors">
            <TableIcon className="w-5 h-5" />
            <span>Meja</span>
          </Link>
        </nav>

        <Link href="/staff/login">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-red-400">
            <LogOut className="w-5 h-5 mr-3" />
            Keluar
          </Button>
        </Link>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard Reservasi</h1>
            <p className="text-muted-foreground">Halo, Manager. Berikut adalah jadwal booking hari ini.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Cari booking..." 
                className="bg-secondary border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-accent outline-none"
              />
            </div>
            <Button size="icon" variant="ghost" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full" />
            </Button>
            <div className="w-10 h-10 bg-primary rounded-full border border-accent/20 flex items-center justify-center font-bold">
              M
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar Management */}
          <div className="lg:col-span-1 space-y-8">
            <Card className="bg-card border-white/5 overflow-hidden">
              <CardHeader className="bg-primary/10 border-b border-white/5">
                <CardTitle className="text-lg">Kalender Booking</CardTitle>
                <CardDescription>Pilih tanggal untuk melihat detail</CardDescription>
              </CardHeader>
              <CardContent className="p-4 flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border border-white/5 bg-secondary/30"
                />
              </CardContent>
            </Card>

            <Card className="bg-card border-white/5">
              <CardHeader>
                <CardTitle className="text-lg">Status Meja</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
                  <span className="text-sm">Total Meja</span>
                  <span className="font-bold">12</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg text-green-400">
                  <span className="text-sm">Tersedia</span>
                  <span className="font-bold">8</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-accent/10 rounded-lg text-accent">
                  <span className="text-sm">Terisi / Booking</span>
                  <span className="font-bold">4</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                Jadwal: {date ? format(date, 'd MMMM yyyy', { locale: id }) : 'Pilih Tanggal'}
              </h2>
              <Button size="sm" className="btn-accent">Tambah Manual</Button>
            </div>

            <div className="space-y-4">
              {mockBookings.map((booking) => (
                <div key={booking.id} className="group bg-card border border-white/5 hover:border-accent/30 rounded-2xl p-6 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-accent font-bold">
                        {booking.table}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">{booking.name}</h4>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {booking.time}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {booking.guests} Tamu</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={cn(
                        "rounded-full px-4 py-1",
                        booking.status === 'Confirmed' ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                      )}>
                        {booking.status}
                      </Badge>
                      <Button variant="ghost" size="icon" className="hover:bg-accent/10 hover:text-accent">
                        <Search className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {mockBookings.length === 0 && (
                <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-white/10 text-muted-foreground">
                  Belum ada reservasi untuk tanggal ini.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
