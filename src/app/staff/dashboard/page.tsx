
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  Search, 
  Bell, 
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  Grid,
  Settings2,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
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

export default function StaffDashboard() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [assigningBooking, setAssigningBooking] = useState<any>(null);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);

  // Bookings Query
  const bookingsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: allBookings, isLoading: dataLoading } = useCollection(bookingsQuery);

  // Tables Query (for assignment)
  const tablesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tables'), orderBy('number', 'asc'));
  }, [db]);

  const { data: tablesData } = useCollection(tablesQuery);

  // Natural sorting for tables
  const sortedTables = useMemo(() => {
    if (!tablesData) return [];
    return [...tablesData].sort((a, b) => 
      a.number.localeCompare(b.number, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [tablesData]);

  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    return allBookings.filter(b => {
      const dateMatch = selectedDate ? b.date === format(selectedDate, 'yyyy-MM-dd') : true;
      const searchMatch = searchQuery 
        ? b.name.toLowerCase().includes(searchQuery.toLowerCase()) || (b.phone && b.phone.includes(searchQuery))
        : true;
      return dateMatch && searchMatch;
    });
  }, [allBookings, selectedDate, searchQuery]);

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
  };

  const openAssignDialog = (booking: any) => {
    setAssigningBooking(booking);
    // Inisialisasi dengan meja yang sudah ada jika ada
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
      {/* Sidebar */}
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 bg-secondary/10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-primary p-2 rounded-xl">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline text-xl font-bold text-foreground">Ambara Panel</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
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

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-headline">Manajemen Reservasi</h1>
            <p className="text-muted-foreground">Admin: {user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input 
                placeholder="Cari nama/kontak..." 
                className="bg-secondary/50 border border-border rounded-full py-2 pl-10 pr-4 text-sm w-64 outline-none focus:ring-2 focus:ring-accent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button size="icon" variant="outline" className="rounded-full relative border-border">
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
              Jadwal: {selectedDate ? format(selectedDate, 'd MMMM yyyy', { locale: id }) : 'Pilih Tanggal'}
            </h2>

            {dataLoading ? (
              <div className="flex justify-center py-20"><RefreshCcw className="animate-spin text-accent" /></div>
            ) : filteredBookings.length > 0 ? (
              <div className="space-y-4">
                {filteredBookings.map((booking: any) => (
                  <div key={booking.id} className="bg-card border border-border hover:border-accent hover:shadow-md rounded-2xl p-6 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="flex gap-5 items-center">
                        <div className="w-16 h-16 bg-secondary rounded-2xl flex flex-col items-center justify-center text-primary font-bold border border-border group-hover:bg-accent/10">
                          <span className="uppercase text-[8px] opacity-60">MEJA</span>
                          <span className="text-sm font-headline truncate px-1">
                            {booking.tableIds && booking.tableIds.length > 0 
                              ? booking.tableIds.join('+') 
                              : (booking.tableId || '??')}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{booking.name}</h4>
                          <div className="flex flex-wrap gap-x-4 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Grid className="w-3 h-3 text-accent" /> {booking.time}</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3 text-accent" /> {booking.guests} Tamu</span>
                            <span className="text-primary font-medium">{booking.phone}</span>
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
              {sortedTables.map((table: any) => (
                <div 
                  key={table.id}
                  onClick={() => toggleTableSelection(table.number)}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all",
                    selectedTables.includes(table.number) ? "border-accent bg-accent/10" : "border-border hover:border-accent/30"
                  )}
                >
                  <span className="text-[9px] font-bold opacity-60">MEJA</span>
                  <span className="text-lg font-headline font-bold text-primary">{table.number}</span>
                  <span className="text-[9px] text-muted-foreground mt-1 flex items-center gap-1">
                    <Users className="w-2 h-2" /> {table.capacity}
                  </span>
                </div>
              ))}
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
