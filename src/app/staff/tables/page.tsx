
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  Grid, 
  Plus, 
  Trash2, 
  Users, 
  ShieldCheck,
  Loader2,
  AlertTriangle,
  CalendarDays,
  Pizza,
  Menu,
  Utensils,
  Settings
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function TableManagementPage() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [newTable, setNewTable] = useState({ number: '', capacity: 2, type: 'Standard' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<{id: string, number: string} | null>(null);

  const isAdmin = user?.email?.toLowerCase() === 'admin.ambara@gmail.com';

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const tablesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tables'), orderBy('number', 'asc'));
  }, [db]);

  const { data: tables, isLoading: tablesLoading } = useCollection(tablesQuery);

  const sortedTables = useMemo(() => {
    if (!tables) return [];
    return [...tables].sort((a, b) => 
      a.number.localeCompare(b.number, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [tables]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast({ variant: "destructive", title: "Akses Ditolak", description: "Hanya Admin yang dapat menambah meja." });
      return;
    }
    setIsSubmitting(true);
    const tableData = {
      number: newTable.number,
      capacity: Number(newTable.capacity) || 0,
      type: newTable.type,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    addDoc(collection(db, 'tables'), tableData)
      .then(() => {
        setNewTable({ number: '', capacity: 2, type: 'Standard' });
        toast({ title: "Berhasil", description: `Meja ${newTable.number} ditambahkan.` });
      })
      .finally(() => setIsSubmitting(false));
  };

  const confirmDelete = async () => {
    if (!tableToDelete || !isAdmin) return;
    deleteDoc(doc(db, 'tables', tableToDelete.id))
      .then(() => toast({ title: "Dihapus", description: `Meja ${tableToDelete.number} dihapus.` }))
      .finally(() => setTableToDelete(null));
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
      <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <LayoutDashboard className="w-5 h-5" />
        <span>Dashboard</span>
      </Link>
      <Link href="/staff/bookings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <CalendarDays className="w-5 h-5" />
        <span>Jadwal Booking</span>
      </Link>
      <Link href="/staff/booking-menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Utensils className="w-5 h-5" />
        <span>Daftar Menu</span>
      </Link>
      <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Pizza className="w-5 h-5" />
        <span>Menu Unggulan</span>
      </Link>
      <Link href="/staff/tables" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
        <Grid className="w-5 h-5" />
        <span className="font-medium">Meja Reservasi</span>
      </Link>
      <Link href="/staff/settings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Settings className="w-5 h-5" />
        <span>Pengaturan</span>
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 space-y-8 bg-secondary/10">
        <div className="flex items-center gap-3">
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
                  <Link href="/staff/dashboard" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <LayoutDashboard className="w-5 h-5" />
                    <span>Dashboard</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/bookings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <CalendarDays className="w-5 h-5" />
                    <span>Jadwal Booking</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/booking-menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Utensils className="w-5 h-5" />
                    <span>Daftar Menu</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Pizza className="w-5 h-5" />
                    <span>Menu Unggulan</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/tables" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
                    <Grid className="w-5 h-5" />
                    <span className="font-medium">Meja Reservasi</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/settings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Settings className="w-5 h-5" />
                    <span>Pengaturan</span>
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
        <header className="mb-10">
          <h1 className="text-3xl font-bold font-headline">Manajemen Meja</h1>
          <p className="text-muted-foreground text-sm">Konfigurasi tata letak dan kapasitas meja restoran.</p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            {isAdmin ? (
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Tambah Meja
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddTable} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tableNumber">Nomor Meja</Label>
                      <Input 
                        id="tableNumber"
                        placeholder="Cth: 01" 
                        value={newTable.number}
                        onChange={(e) => setNewTable({...newTable, number: e.target.value.toUpperCase()})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Kapasitas</Label>
                      <Input 
                        id="capacity"
                        type="number" 
                        min="1"
                        value={newTable.capacity || ''}
                        onChange={(e) => setNewTable({...newTable, capacity: parseInt(e.target.value) || 0})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tableType">Kategori</Label>
                      <select 
                        id="tableType"
                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none"
                        value={newTable.type}
                        onChange={(e) => setNewTable({...newTable, type: e.target.value})}
                      >
                        <option value="Standard">Standard</option>
                        <option value="VIP">VIP</option>
                        <option value="Outdoor">Outdoor</option>
                      </select>
                    </div>
                    <Button type="submit" className="w-full btn-accent" disabled={isSubmitting}>
                      {isSubmitting ? "Memproses..." : "Simpan Meja"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="p-8 bg-secondary/20 rounded-2xl border-2 border-dashed border-border text-center">
                <ShieldCheck className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="font-bold mb-1 text-sm">Akses Terbatas</h3>
                <p className="text-[10px] text-muted-foreground">Hanya Administrator yang dapat mengelola meja.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid sm:grid-cols-2 gap-4">
              {tablesLoading ? (
                <div className="col-span-full py-20 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : sortedTables && sortedTables.length > 0 ? (
                sortedTables.map((table: any) => (
                  <Card key={table.id} className="relative border-border shadow-sm overflow-hidden">
                    <CardContent className="p-6 flex flex-col items-center justify-center min-h-[160px]">
                      {isAdmin && (
                        <Button 
                          variant="ghost" size="icon"
                          onClick={() => setTableToDelete({id: table.id, number: table.number})}
                          className="absolute top-2 right-2 text-muted-foreground hover:text-red-500 h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                      <div className="text-center">
                        <p className="text-[8px] font-bold uppercase text-primary/60 mb-1 tracking-wider">MEJA</p>
                        <p className="text-3xl font-headline font-bold text-primary">{table.number}</p>
                        <p className="text-xs font-medium mt-2">{table.type}</p>
                        <div className="mt-3 flex items-center gap-1 justify-center text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                          <Users className="w-3 h-3" /> Maks {table.capacity}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground">Belum ada meja.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <AlertDialog open={!!tableToDelete} onOpenChange={() => setTableToDelete(null)}>
        <AlertDialogContent className="w-[90vw] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Meja {tableToDelete?.number}?</AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini permanen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1 rounded-full">Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="flex-1 bg-red-500 text-white rounded-full">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
