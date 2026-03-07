'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  Search, 
  Bell, 
  Loader2,
  CalendarDays,
  Grid,
  RefreshCcw,
  Pizza,
  Menu,
  AlertTriangle,
  ArrowRight,
  BellRing
} from 'lucide-react';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase, useFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, limit, doc, setDoc } from 'firebase/firestore';
import { getToken } from 'firebase/messaging';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from '@/hooks/use-toast';

export default function StaffDashboard() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { messaging } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [showWarning, setShowWarning] = useState(false);
  const [unassignedToday, setUnassignedToday] = useState<any[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  
  const isInitialLoad = useRef(true);

  // Bookings Query - Ambil semua untuk kebutuhan pencarian global di client
  const bookingsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: allBookings, isLoading: dataLoading } = useCollection(bookingsQuery);

  // Real-time Notification Listener
  useEffect(() => {
    if (!db || !user) return;

    // Listener for new bookings only (real-time)
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (isInitialLoad.current) {
        isInitialLoad.current = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const newBooking = change.doc.data();
          
          // Show browser notification if permitted
          if (Notification.permission === 'granted') {
            new Notification('Reservasi Baru Masuk!', {
              body: `${newBooking.name} - ${newBooking.guests} tamu pada ${newBooking.time}`,
              icon: 'https://i.imgur.com/x6SPOOI.png'
            });
            
            // Play notification sound
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(() => {});
          }

          toast({
            title: "Reservasi Baru!",
            description: `${newBooking.name} memesan untuk jam ${newBooking.time}.`,
          });
        }
      });
    });

    return () => unsubscribe();
  }, [db, user, toast]);

  // Handle FCM Token & Permissions
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!messaging || !user) return;

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === 'granted') {
        const token = await getToken(messaging, {
          vapidKey: 'BIq53jzQdBkxrpuJvquGtuxyAbXJYBqnceEpIRSuIlfs5qgVs0Zp7kkorQxjwySj5ftT9h0qDu7_c-slU7f9b-I'
        });

        if (token) {
          // Store token in Firestore linked to user
          await setDoc(doc(db, 'fcmTokens', user.uid), {
            token: token,
            email: user.email,
            updatedAt: new Date().toISOString()
          }, { merge: true });

          toast({
            title: "Notifikasi Aktif",
            description: "Perangkat ini sekarang akan menerima pemberitahuan reservasi.",
          });
        }
      }
    } catch (error) {
      console.error('Failed to get FCM token', error);
    }
  };

  // Identify dates with bookings
  const bookedDates = useMemo(() => {
    if (!allBookings) return [];
    return allBookings
      .filter(b => b.date)
      .map(b => parseISO(b.date));
  }, [allBookings]);

  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    
    return allBookings.filter(b => {
      // Jika ada pencarian, prioritaskan pencarian ke seluruh data
      const searchMatch = searchQuery 
        ? b.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
          (b.phone && b.phone.includes(searchQuery))
        : true;
      
      if (searchQuery) {
        return searchMatch;
      }

      // Jika tidak ada pencarian, filter berdasarkan tanggal yang dipilih
      const dateMatch = selectedDate ? b.date === format(selectedDate, 'yyyy-MM-dd') : true;
      return dateMatch;
    });
  }, [allBookings, selectedDate, searchQuery]);

  useEffect(() => {
    if (allBookings) {
      const today = format(new Date(), 'yyyy-MM-dd');
      const unassigned = allBookings.filter(b => 
        b.date === today && 
        b.status !== 'Cancelled' && 
        (!b.tableIds || b.tableIds.length === 0) &&
        (b.tableId === 'General' || !b.tableId)
      );
      
      if (unassigned.length > 0) {
        setUnassignedToday(unassigned);
        setShowWarning(true);
      }
    }
  }, [allBookings]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/20">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const NavLinks = () => (
    <nav className="flex-1 space-y-2">
      <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
        <LayoutDashboard className="w-5 h-5" />
        <span className="font-medium">Dashboard</span>
      </Link>
      <Link href="/staff/bookings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <CalendarDays className="w-5 h-5" />
        <span>Jadwal Booking</span>
      </Link>
      <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Pizza className="w-5 h-5" />
        <span>Daftar Menu</span>
      </Link>
      <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Grid className="w-5 h-5" />
        <span>Meja Reservasi</span>
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 bg-secondary/10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-primary p-2 rounded-xl">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline text-xl font-bold text-foreground">Ambara Panel</span>
        </div>
        <NavLinks />
        <div className="pt-6 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-red-500" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-3" />
            Keluar Sistem
          </Button>
        </div>
      </aside>

      <header className="md:hidden flex items-center justify-between p-4 border-b bg-white sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-primary" />
          <span className="font-headline font-bold text-lg">Ambara Panel</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader className="mb-8">
              <SheetTitle className="text-left font-headline text-2xl flex items-center gap-2 text-primary">
                <UtensilsCrossed className="w-6 h-6" /> Ambara
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col h-full">
              <nav className="flex-1 space-y-2">
                <SheetClose asChild>
                  <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/bookings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <CalendarDays className="w-5 h-5" />
                    <span>Jadwal Booking</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Pizza className="w-5 h-5" />
                    <span>Daftar Menu</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Grid className="w-5 h-5" />
                    <span>Meja Reservasi</span>
                  </Link>
                </SheetClose>
              </nav>
              <div className="mt-auto pb-8 border-t pt-4">
                <Button variant="ghost" className="w-full justify-start text-red-500" onClick={handleLogout}>
                  <LogOut className="w-5 h-5 mr-3" />
                  Keluar Sistem
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Notification Permission Banner */}
        {notificationPermission !== 'granted' && (
          <div className="mb-8 p-4 bg-accent/10 border border-accent/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in-0 slide-in-from-top-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-accent-foreground" />
              </div>
              <div className="text-center sm:text-left">
                <p className="font-bold text-sm">Aktifkan Notifikasi Reservasi</p>
                <p className="text-xs text-muted-foreground">Terima pemberitahuan langsung saat ada pesanan baru masuk.</p>
              </div>
            </div>
            <Button onClick={requestNotificationPermission} className="btn-accent rounded-full text-xs px-6 font-bold shadow-md shrink-0">
              Izinkan Notifikasi
            </Button>
          </div>
        )}

        <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-headline">Dashboard Staf</h1>
            <p className="text-muted-foreground text-sm">Status Login: {user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Cari nama/kontak..." 
                className="bg-secondary/50 border border-border rounded-full py-2 pl-10 pr-4 text-sm w-full sm:w-64 outline-none focus:ring-2 focus:ring-accent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button size="icon" variant="outline" className="rounded-full relative border-border shrink-0">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-background" />
            </Button>
          </div>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-8">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Filter Tanggal</CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-xl border border-border bg-card"
                  modifiers={{ booked: bookedDates }}
                  modifiersClassNames={{
                    booked: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-accent after:rounded-full"
                  }}
                />
              </CardContent>
            </Card>

            <Card className="bg-primary text-white shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">Statistik Hari Ini</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-4 rounded-xl text-center">
                  <p className="text-[10px] opacity-70 mb-1 uppercase">Total</p>
                  <p className="text-2xl font-bold">{filteredBookings.length}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-xl text-center">
                  <p className="text-[10px] opacity-70 mb-1 uppercase">Pending</p>
                  <p className="text-2xl font-bold text-accent">{filteredBookings.filter(b => b.status === 'Pending').length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-xl font-bold">
              {searchQuery ? `Hasil Pencarian: "${searchQuery}"` : "Ringkasan Aktivitas"}
            </h2>
            {dataLoading ? (
              <div className="flex justify-center py-20"><RefreshCcw className="animate-spin text-accent" /></div>
            ) : filteredBookings.length > 0 ? (
              <div className="space-y-4">
                {filteredBookings.slice(0, 10).map((booking: any) => (
                  <div key={booking.id} className="bg-card border border-border rounded-2xl p-6 hover:border-accent transition-all cursor-default">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4 items-center">
                        <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-primary font-bold shrink-0">
                          {booking.tableIds && booking.tableIds.length > 0 ? booking.tableIds.join('+') : (booking.tableId || '?')}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm sm:text-base">{booking.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(booking.date), 'd MMM yyyy', { locale: id })} • {booking.time} WIB • {booking.guests} Tamu
                          </p>
                        </div>
                      </div>
                      <Badge className={cn(
                        "rounded-full px-3 py-1 text-[10px] font-bold uppercase",
                        booking.status === 'Confirmed' ? "bg-green-100 text-green-700" : 
                        booking.status === 'Cancelled' ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                      )}>
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                {!searchQuery && (
                  <Link href="/staff/bookings" className="block text-center p-4 text-primary font-bold text-sm hover:underline">
                    Lihat Jadwal & Okupansi Meja &rarr;
                  </Link>
                )}
              </div>
            ) : (
              <div className="py-20 text-center border-2 border-dashed border-border rounded-3xl bg-secondary/5">
                <p className="text-muted-foreground">
                  {searchQuery ? "Tidak ditemukan reservasi yang cocok." : "Tidak ada aktivitas pada tanggal ini."}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Dialog open={showWarning} onOpenChange={setShowWarning}>
        <DialogContent className="max-w-md w-[95vw] rounded-2xl border-2 border-red-100">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <DialogTitle className="text-2xl font-headline text-red-600">Peringatan Penting!</DialogTitle>
            <DialogDescription className="text-base mt-2">
              Terdapat <strong className="text-foreground">{unassignedToday.length} reservasi</strong> untuk hari ini yang <strong className="text-red-600">belum dialokasikan ke nomor meja</strong>.
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-secondary/30 rounded-xl p-4 my-4 max-h-[150px] overflow-y-auto">
            <ul className="space-y-2">
              {unassignedToday.map((b, i) => (
                <li key={i} className="text-sm flex justify-between items-center border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <span className="font-bold">{b.name}</span>
                  <span className="text-xs bg-white px-2 py-0.5 rounded border">{b.time} WIB</span>
                </li>
              ))}
            </ul>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setShowWarning(false)} className="flex-1 rounded-full order-2 sm:order-1">Tutup</Button>
            <Button asChild className="flex-1 btn-primary rounded-full order-1 sm:order-2 font-bold shadow-lg">
              <Link href="/staff/bookings" className="flex items-center gap-2 justify-center">
                Atur Meja Sekarang <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
