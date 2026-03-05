
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UtensilsCrossed, Calendar as CalendarIcon, Clock, Users, Table as TableIcon, LayoutDashboard, LogOut, Search, Bell, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';

const mockBookings = [
  { id: 1, name: 'Budi Santoso', table: 'T2', guests: 2, time: '19:00', status: 'Confirmed' },
  { id: 2, name: 'Ani Wijaya', table: 'VIP1', guests: 4, time: '20:00', status: 'Pending' },
  { id: 3, name: 'Siti Aminah', table: 'T5', guests: 6, time: '18:30', status: 'Confirmed' },
];

export default function StaffDashboard() {
  const { user, isLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [date, setDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, isLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 space-y-8 bg-secondary/30">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="w-6 h-6 text-primary" />
          <span className="font-headline text-xl font-bold text-foreground">Ambara Panel</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link href="#" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-md">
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

        <Button 
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-red-500"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Keluar
        </Button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard Reservasi</h1>
            <p className="text-muted-foreground">Halo, {user.email}. Berikut adalah jadwal booking hari ini.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Cari booking..." 
                className="bg-secondary border border-border rounded-full py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-accent outline-none"
              />
            </div>
            <Button size="icon" variant="ghost" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full" />
            </Button>
            <div className="w-10 h-10 bg-primary text-white rounded-full border border-primary flex items-center justify-center font-bold">
              {user.email?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar Management */}
          <div className="lg:col-span-1 space-y-8">
            <Card className="bg-card border-border overflow-hidden shadow-sm">
              <CardHeader className="bg-secondary/50 border-b border-border">
                <CardTitle className="text-lg">Kalender Booking</CardTitle>
                <CardDescription>Pilih tanggal untuk melihat detail</CardDescription>
              </CardHeader>
              <CardContent className="p-4 flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border border-border bg-background"
                />
              </CardContent>
            </Card>

            <Card className="bg-card border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Status Meja</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span className="text-sm">Total Meja</span>
                  <span className="font-bold">12</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg text-green-700">
                  <span className="text-sm">Tersedia</span>
                  <span className="font-bold">8</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-accent/10 rounded-lg text-accent-foreground font-medium">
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
                <div key={booking.id} className="group bg-card border border-border hover:border-accent shadow-sm rounded-2xl p-6 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-primary font-bold">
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
                        booking.status === 'Confirmed' ? "bg-green-100 text-green-700 border-green-200" : "bg-yellow-100 text-yellow-700 border-yellow-200"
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
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
