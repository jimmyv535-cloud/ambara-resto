'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  CalendarDays,
  Grid,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  Users,
  Settings2,
  Pizza,
  Info
} from 'lucide-react';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from '@/hooks/use-toast';
import React from 'react';

export default function BookingsSchedulePage() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [assigningBooking, setAssigningBooking] = useState<any>(null);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);

  // Bookings Query
  const bookingsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: allBookings, isLoading: dataLoading } = useCollection(bookingsQuery);

  // Identify dates with bookings for calendar indicators
  const bookedDates = useMemo(() => {
    if (!allBookings) return [];
    return allBookings.filter(b => b.date).map(b => parseISO(b.date));
  }, [allBookings]);

  // Tables Query (for assignment and occupancy map)
  const tablesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tables'), orderBy('number', 'asc'));
  }, [db]);

  const { data: tablesData } = useCollection(tablesQuery);

  const sortedTables = useMemo(() => {
    if (!tablesData) return [];
    return [...tablesData].sort((a, b) => 
      a.number.localeCompare(b.number, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [tablesData]);

  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    return allBookings.filter(b => {
      if (!selectedDate) return true;
      return b.date === format(selectedDate, 'yyyy-MM-dd') && b.status !== 'Cancelled';
    });
  }, [allBookings, selectedDate]);

  // Calculate table occupancy for the selected date
  const tableOccupancy = useMemo(() => {
    const occupancy: Record<string, { bookingName: string, status: string }> = {};
    filteredBookings.forEach(booking => {
      if (booking.tableIds && Array.isArray(booking.tableIds)) {
        booking.tableIds.forEach((num: string) => {
          occupancy[num] = { bookingName: booking.name, status: booking.status };
        });
      } else if (booking.tableId && booking.tableId !== 'General') {
        occupancy[booking.tableId] = { bookingName: booking.name, status: booking.status };
      }
    });
    return occupancy;
  }, [filteredBookings]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const updateStatus = async (bookingId: string, newStatus: string) => {
    const bookingRef = doc(db, 'bookings', bookingId);
    updateDoc(bookingRef, { status: newStatus });
    toast({
      title: "Status Diperbarui",
      description: `Reservasi telah ditandai sebagai ${newStatus}.`,
    });
  };

  const openAssignDialog = (booking: any) => {
    setAssigningBooking(booking);
    setSelectedTables(booking.tableIds || (booking.tableId && booking.tableId !== 'General' ? [booking.tableId] : []));
  };

  const saveTableAssignment = async () => {
    if (!assigningBooking) return;
    
    const bookingRef = doc(db, 'bookings', assigningBooking.id);
    updateDoc(bookingRef, { 
      tableIds: selectedTables,
      tableId: selectedTables.length > 0 ? selectedTables[0] : 'General'
    });

    toast({
      title: "Meja Diperbarui",
      description: `Reservasi ${assigningBooking.name} telah dialokasikan ke meja: ${selectedTables.join(', ')}`,
    });
    
    setAssigningBooking(null);
  };

  const toggleTableSelection = (tableNumber: string) => {
    setSelectedTables(prev => 
      prev.includes(tableNumber) 
        ? prev.filter(t => t !== tableNumber) 
        : [...prev, tableNumber]
    );
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/20">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 bg-secondary/10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-primary p-2 rounded-xl">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline text-xl font-bold text-foreground">Ambara Panel</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/staff/bookings" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
            <CalendarDays className="w-5 h-5" />
            <span className="font-medium">Jadwal Booking</span>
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

        <div className="pt-6 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-red-500" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-3" />
            Keluar Sistem
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-foreground font-headline">Jadwal Reservasi</h1>
          <p className="text-muted-foreground">Lihat dan kelola semua pesanan meja tamu.</p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Kalender Jadwal</CardTitle>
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

            <Card className="border-border shadow-sm overflow-hidden">
              <CardHeader className="bg-secondary/20 pb-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Grid className="w-4 h-4 text-primary" /> Okupansi Meja Real-time
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-4 gap-2">
                  {sortedTables.map((table: any) => {
                    const occupancy = tableOccupancy[table.number];
                    return (
                      <div 
                        key={table.id} 
                        className={cn(
                          "aspect-square flex flex-col items-center justify-center rounded-lg border text-[10px] font-bold transition-all relative group",
                          occupancy 
                            ? "bg-red-50 border-red-200 text-red-700" 
                            : "bg-green-50 border-green-200 text-green-700"
                        )}
                        title={occupancy ? `Dipesan oleh: ${occupancy.bookingName}` : 'Meja Kosong'}
                      >
                        <span>{table.number}</span>
                        {occupancy && (
                          <div className="absolute inset-0 bg-red-600/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg p-1 text-center text-[8px] leading-tight">
                            {occupancy.bookingName.split(' ')[0]}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 space-y-2 border-t pt-4">
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <div className="w-3 h-3 bg-green-50 border border-green-200 rounded" /> Meja Tersedia
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <div className="w-3 h-3 bg-red-50 border border-red-200 rounded" /> Meja Terisi / Gabung
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded-xl flex gap-2 items-start">
                    <Info className="w-3 h-3 text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-[9px] text-blue-700 leading-relaxed italic">
                      Meja merah menunjukkan meja yang sedang digunakan oleh tamu pada tanggal terpilih.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Daftar Booking: {selectedDate ? format(selectedDate, 'd MMMM yyyy', { locale: id }) : 'Pilih Tanggal'}
              </h2>
              <Badge variant="outline" className="border-primary text-primary font-bold">
                {filteredBookings.length} Pesanan Aktif
              </Badge>
            </div>

            {dataLoading ? (
              <div className="flex justify-center py-20"><RefreshCcw className="animate-spin text-accent" /></div>
            ) : filteredBookings.length > 0 ? (
              <div className="grid gap-4">
                {filteredBookings.map((booking: any) => (
                  <div key={booking.id} className="bg-card border border-border hover:border-accent hover:shadow-md rounded-2xl p-6 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="flex gap-5 items-center">
                        <div className={cn(
                          "w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-bold border",
                          booking.tableIds && booking.tableIds.length > 1 
                            ? "bg-accent/10 border-accent/30 text-accent-foreground" 
                            : "bg-secondary border-border text-primary"
                        )}>
                          <span className="uppercase text-[8px] opacity-60">
                            {booking.tableIds && booking.tableIds.length > 1 ? 'GABUNGAN' : 'MEJA'}
                          </span>
                          <span className="text-sm font-headline truncate px-1">
                            {booking.tableIds && booking.tableIds.length > 0 
                              ? booking.tableIds.join('+') 
                              : (booking.tableId || '??')}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{booking.name}</h4>
                          <div className="flex flex-wrap gap-x-4 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1 font-bold text-primary">{booking.time} WIB</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3 text-accent" /> {booking.guests} Tamu</span>
                            <span className="text-primary">{booking.phone}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={cn(
                          "rounded-full px-3 py-1 text-[10px] font-bold uppercase",
                          booking.status === 'Confirmed' ? "bg-green-100 text-green-700" : 
                          booking.status === 'Cancelled' ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                        )}>
                          {booking.status}
                        </Badge>
                        
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" size="icon" className="rounded-full border-border"
                            onClick={() => openAssignDialog(booking)}
                            title="Atur Meja"
                          >
                            <Settings2 className="w-4 h-4" />
                          </Button>
                          
                          {booking.status === 'Pending' && (
                            <>
                              <Button 
                                variant="ghost" size="icon" className="text-green-600 rounded-full"
                                onClick={() => updateStatus(booking.id, 'Confirmed')}
                              >
                                <CheckCircle2 className="w-5 h-5" />
                              </Button>
                              <Button 
                                variant="ghost" size="icon" className="text-red-500 rounded-full"
                                onClick={() => updateStatus(booking.id, 'Cancelled')}
                              >
                                <XCircle className="w-5 h-5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center border-2 border-dashed border-border rounded-3xl">
                <p className="text-muted-foreground">Tidak ada reservasi untuk tanggal ini.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Dialog open={!!assigningBooking} onOpenChange={() => setAssigningBooking(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline">Alokasi Meja</DialogTitle>
            <DialogDescription>Pilih satu atau beberapa meja untuk reservasi <strong>{assigningBooking?.name}</strong>.</DialogDescription>
          </DialogHeader>

          <div className="py-6 max-h-[400px] overflow-y-auto pr-2">
            <div className="grid grid-cols-3 gap-3">
              {sortedTables.map((table: any) => {
                const isOccupiedByOthers = tableOccupancy[table.number] && 
                                           tableOccupancy[table.number].bookingName !== assigningBooking?.name;
                return (
                  <div 
                    key={table.id}
                    onClick={() => !isOccupiedByOthers && toggleTableSelection(table.number)}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                      isOccupiedByOthers ? "opacity-30 grayscale cursor-not-allowed bg-secondary/50 border-transparent" : "cursor-pointer",
                      selectedTables.includes(table.number) ? "border-accent bg-accent/10" : "border-border hover:border-accent/30"
                    )}
                  >
                    <span className="text-[9px] font-bold opacity-60">MEJA</span>
                    <span className="text-lg font-headline font-bold text-primary">{table.number}</span>
                    <span className="text-[9px] text-muted-foreground mt-1 flex items-center gap-1">
                      <Users className="w-2 h-2" /> {table.capacity}
                    </span>
                    {isOccupiedByOthers && (
                      <span className="text-[7px] text-red-600 font-bold uppercase mt-1">Terisi</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssigningBooking(null)} className="rounded-full">Batal</Button>
            <Button onClick={saveTableAssignment} className="btn-accent rounded-full font-bold px-8">Simpan Gabungan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
