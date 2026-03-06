
'use client';

import { useState, useMemo } from 'react';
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
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUser, useAuth, useFirestore, useCollection } from '@/firebase';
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

  const isAdmin = user?.email === 'admin.ambara@gmail.com';

  const tablesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'tables'), orderBy('number', 'asc'));
  }, [db]);

  const { data: tables, loading: tablesLoading } = useCollection(tablesQuery);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    
    setIsSubmitting(true);
    const tableData = {
      ...newTable,
      capacity: Number(newTable.capacity) || 0,
      isActive: true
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

  const handleDeleteTable = (id: string, tableNumber: string) => {
    if (!isAdmin) {
      toast({ 
        variant: "destructive", 
        title: "Akses Ditolak", 
        description: "Hanya Administrator yang dapat menghapus meja." 
      });
      return;
    }

    if (!confirm(`Hapus meja ${tableNumber} dari sistem?`)) return;

    const tableRef = doc(db, 'tables', id);
    deleteDoc(tableRef)
      .then(() => {
        toast({ title: "Dihapus", description: `Meja ${tableNumber} telah dihapus.` });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: tableRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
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
      {/* Sidebar */}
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

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold font-headline">Meja Reservasi</h1>
          <p className="text-muted-foreground">Kelola posisi dan ketersediaan meja restoran.</p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Form Tambah (Admin Only) */}
          <div className="lg:col-span-4">
            {isAdmin ? (
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Tambah Meja Baru
                  </CardTitle>
                  <CardDescription>Akses khusus Administrator</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddTable} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tableNumber">Nomor Meja</Label>
                      <Input 
                        id="tableNumber"
                        placeholder="Misal: 1 atau VIP1" 
                        value={newTable.number}
                        onChange={(e) => setNewTable({...newTable, number: e.target.value.toUpperCase()})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Kapasitas (Orang)</Label>
                      <Input 
                        id="capacity"
                        type="number" 
                        min="1"
                        value={String(newTable.capacity)}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                          setNewTable({...newTable, capacity: isNaN(val) ? 0 : val});
                        }}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tableType">Tipe</Label>
                      <select 
                        id="tableType"
                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-accent outline-none"
                        value={newTable.type}
                        onChange={(e) => setNewTable({...newTable, type: e.target.value})}
                      >
                        <option value="Standard">Standard</option>
                        <option value="VIP">VIP</option>
                      </select>
                    </div>
                    <Button type="submit" className="w-full btn-accent" disabled={isSubmitting}>
                      {isSubmitting ? "Menyimpan..." : "Tambah Meja"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="p-6 bg-secondary/20 rounded-2xl border border-dashed border-border text-center">
                <ShieldCheck className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium">Hanya Admin yang dapat menambah atau menghapus meja.</p>
              </div>
            )}
          </div>

          {/* List Meja */}
          <div className="lg:col-span-8">
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {tablesLoading ? (
                <div className="col-span-full py-20 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>
              ) : (
                tables?.map((table: any) => (
                  <Card key={table.id} className="group hover:border-accent transition-all relative border-border shadow-sm">
                    <CardContent className="p-8 flex flex-col items-center justify-center min-h-[220px]">
                      {isAdmin && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteTable(table.id, table.number)}
                          className="absolute top-3 right-3 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                      
                      <div className="relative flex flex-col items-center justify-center mb-6">
                        <div className="absolute w-16 h-16 bg-secondary/60 rounded-full -z-0" />
                        <div className="relative z-10 text-center">
                          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/80 leading-none mb-1">MEJA</p>
                          <p className="text-3xl font-headline font-bold text-primary leading-none">{table.number}</p>
                        </div>
                      </div>

                      <h4 className="font-headline text-2xl font-bold text-foreground mb-2 text-center">{table.type}</h4>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" /> 
                        <span>Kapasitas {table.capacity} Orang</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
            
            {tables?.length === 0 && !tablesLoading && (
              <div className="py-20 text-center bg-secondary/10 rounded-3xl border-2 border-dashed border-border">
                <p className="text-muted-foreground">Belum ada data meja. Silakan tambahkan meja baru.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
