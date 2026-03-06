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
  Pizza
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
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

    const tablesRef = collection(db, 'tables');
    addDoc(tablesRef, tableData)
      .then(() => {
        setNewTable({ number: '', capacity: 2, type: 'Standard' });
        toast({ title: "Berhasil", description: `Meja ${newTable.number} telah ditambahkan.` });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: 'tables',
          operation: 'create',
          requestResourceData: tableData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const confirmDelete = async () => {
    if (!tableToDelete || !isAdmin) return;

    const tableRef = doc(db, 'tables', tableToDelete.id);
    
    deleteDoc(tableRef)
      .then(() => {
        toast({ title: "Dihapus", description: `Meja ${tableToDelete.number} telah dihapus dari sistem.` });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: tableRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setTableToDelete(null);
      });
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
      <aside className="w-64 border-r border-border hidden md:flex flex-col p-6 space-y-8 bg-secondary/10">
        <div className="flex items-center gap-3">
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
          <Link href="/staff/bookings" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
            <CalendarDays className="w-5 h-5" />
            <span>Jadwal Booking</span>
          </Link>
          <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
            <Pizza className="w-5 h-5" />
            <span>Daftar Menu</span>
          </Link>
          <Link href="/staff/tables" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
            <Grid className="w-5 h-5" />
            <span className="font-medium">Meja Reservasi</span>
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
          <h1 className="text-3xl font-bold font-headline">Manajemen Meja</h1>
          <p className="text-muted-foreground">Konfigurasi tata letak dan kapasitas meja restoran.</p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            {isAdmin ? (
              <Card className="border-border shadow-sm sticky top-8">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Tambah Meja
                  </CardTitle>
                  <CardDescription>Masukkan detail meja baru di bawah ini.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddTable} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tableNumber">Nomor Meja</Label>
                      <Input 
                        id="tableNumber"
                        placeholder="Cth: 01, VIP-A" 
                        value={newTable.number}
                        onChange={(e) => setNewTable({...newTable, number: e.target.value.toUpperCase()})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Kapasitas Tamu</Label>
                      <Input 
                        id="capacity"
                        type="number" 
                        min="1"
                        value={newTable.capacity || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                          setNewTable({...newTable, capacity: isNaN(val) ? 0 : val});
                        }}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tableType">Kategori</Label>
                      <select 
                        id="tableType"
                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-accent outline-none"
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
                <h3 className="font-bold mb-1">Akses Terbatas</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Hanya akun Administrator yang diizinkan mengelola data master meja.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {tablesLoading ? (
                <div className="col-span-full py-20 text-center flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Memuat daftar meja...</p>
                </div>
              ) : sortedTables && sortedTables.length > 0 ? (
                sortedTables.map((table: any) => (
                  <Card key={table.id} className="group hover:border-accent transition-all relative border-border shadow-sm overflow-hidden">
                    <CardContent className="p-8 flex flex-col items-center justify-center min-h-[220px]">
                      {isAdmin && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setTableToDelete({id: table.id, number: table.number})}
                          className="absolute top-2 right-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-full h-8 w-8"
                          title="Hapus Meja"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                      
                      <div className="relative flex flex-col items-center justify-center mb-6">
                        <div className="absolute w-20 h-20 bg-primary/5 rounded-full -z-0" />
                        <div className="relative z-10 text-center">
                          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary/60 mb-1">MEJA</p>
                          <p className="text-4xl font-headline font-bold text-primary leading-none">{table.number}</p>
                        </div>
                      </div>

                      <h4 className="font-headline text-xl font-bold text-foreground mb-2">{table.type}</h4>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium bg-secondary/50 px-3 py-1 rounded-full">
                        <Users className="w-3 h-3 text-accent" /> 
                        <span>Maks {table.capacity} Orang</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground">Belum ada meja yang terdaftar.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <AlertDialog open={!!tableToDelete} onOpenChange={(open) => !open && setTableToDelete(null)}>
        <AlertDialogContent className="rounded-2xl border-2">
          <AlertDialogHeader>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4 mx-auto sm:mx-0">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <AlertDialogTitle className="text-xl font-headline">Hapus Meja {tableToDelete?.number}?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground leading-relaxed">
              Tindakan ini tidak dapat dibatalkan. Meja akan dihapus secara permanen dari basis data restoran.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-full">Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-full font-bold px-6"
            >
              Ya, Hapus Meja
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
