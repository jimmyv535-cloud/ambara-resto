'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  Grid, 
  Plus, 
  Trash2, 
  Loader2,
  CalendarDays,
  Pizza,
  ArrowRight,
  Upload,
  Eye,
  X
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { useUser, useAuth, useFirestore, useStorage, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function MenuManagementPage() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  
  const [newMenu, setNewMenu] = useState({ name: '', description: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuToDelete, setMenuToDelete] = useState<{id: string, name: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.email?.toLowerCase() === 'admin.ambara@gmail.com';

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'menuItems'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: menuItems, isLoading: menuLoading } = useCollection(menuQuery);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const clearFileSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast({ variant: "destructive", title: "Akses Ditolak", description: "Hanya Admin yang dapat mengelola menu." });
      return;
    }

    if (!selectedFile) {
      toast({ variant: "destructive", title: "Foto Wajib", description: "Silakan pilih foto menu terlebih dahulu." });
      return;
    }
    
    setIsSubmitting(true);

    try {
      // 1. Upload ke Firebase Storage
      const storageRef = ref(storage, `menu-images/${Date.now()}-${selectedFile.name}`);
      const uploadResult = await uploadBytes(storageRef, selectedFile);
      const downloadUrl = await getDownloadURL(uploadResult.ref);

      // 2. Simpan ke Firestore
      const menuData = {
        name: newMenu.name,
        imageUrl: downloadUrl,
        description: newMenu.description,
        isAvailable: true,
        price: 0, 
        categoryId: 'general',
        createdAt: serverTimestamp()
      };

      const menuRef = collection(db, 'menuItems');
      await addDoc(menuRef, menuData);

      setNewMenu({ name: '', description: '' });
      clearFileSelection();
      toast({ title: "Berhasil", description: `${newMenu.name} telah ditambahkan ke menu.` });

    } catch (error: any) {
      console.error("Upload error:", error);
      toast({ 
        variant: "destructive", 
        title: "Gagal Mengunggah", 
        description: "Pastikan Anda login sebagai Admin dan ukuran file tidak terlalu besar." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!menuToDelete || !isAdmin) return;

    const docRef = doc(db, 'menuItems', menuToDelete.id);
    
    deleteDoc(docRef)
      .then(() => {
        toast({ title: "Dihapus", description: `${menuToDelete.name} telah dihapus dari menu.` });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setMenuToDelete(null);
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
          <Link href="/staff/menu" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
            <Pizza className="w-5 h-5" />
            <span className="font-medium">Daftar Menu</span>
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
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold font-headline">Manajemen Menu</h1>
            <p className="text-muted-foreground">Kelola daftar hidangan yang tampil di landing page.</p>
          </div>
          <Button variant="outline" asChild className="rounded-full hidden sm:flex">
            <Link href="/#menu" target="_blank" className="flex items-center gap-2">
              Lihat Landing Page <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            {isAdmin ? (
              <Card className="border-border shadow-sm sticky top-8">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Tambah Menu Baru
                  </CardTitle>
                  <CardDescription>Unggah foto asli masakan Anda.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddMenu} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nama Hidangan</Label>
                      <Input 
                        id="name"
                        placeholder="Cth: Nasi Goreng Ambara" 
                        value={newMenu.name}
                        onChange={(e) => setNewMenu({...newMenu, name: e.target.value})}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Foto Menu</Label>
                      {!previewUrl ? (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-secondary/30 transition-all"
                        >
                          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                            <Upload className="w-6 h-6 text-primary" />
                          </div>
                          <p className="text-xs text-muted-foreground font-medium">Klik untuk pilih foto</p>
                        </div>
                      ) : (
                        <div className="relative group rounded-xl overflow-hidden border border-border h-48 w-full bg-muted">
                          <Image 
                            src={previewUrl} 
                            alt="Preview" 
                            fill 
                            className="object-cover" 
                            unoptimized 
                          />
                          <button 
                            type="button"
                            onClick={clearFileSelection}
                            className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Deskripsi</Label>
                      <Textarea 
                        id="description"
                        placeholder="Jelaskan bahan atau rasa masakan..." 
                        className="min-h-[100px]"
                        value={newMenu.description}
                        onChange={(e) => setNewMenu({...newMenu, description: e.target.value})}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full btn-accent" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Mengunggah...
                        </>
                      ) : "Terbitkan Menu"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="p-8 bg-secondary/20 rounded-2xl border-2 border-dashed border-border text-center">
                <Pizza className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="font-bold mb-1">Akses Terbatas</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Hanya Admin yang diizinkan mengelola daftar menu utama.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid sm:grid-cols-2 gap-6">
              {menuLoading ? (
                <div className="col-span-full py-20 text-center flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Memuat daftar menu...</p>
                </div>
              ) : menuItems && menuItems.length > 0 ? (
                menuItems.map((item: any) => (
                  <Card key={item.id} className="group hover:border-accent transition-all relative border-border shadow-sm overflow-hidden flex flex-col">
                    <div className="relative h-48 w-full">
                      <Image 
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&h=400&auto=format&fit=crop'} 
                        alt={item.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {isAdmin && (
                          <Button 
                            variant="destructive" 
                            size="icon"
                            onClick={() => setMenuToDelete({id: item.id, name: item.name})}
                            className="rounded-full h-10 w-10 shadow-lg"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        )}
                        <Link href={item.imageUrl} target="_blank">
                          <Button variant="secondary" size="icon" className="rounded-full h-10 w-10">
                            <Eye className="w-5 h-5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xl font-headline font-bold text-primary">{item.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground">Belum ada menu yang diterbitkan.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <AlertDialog open={!!menuToDelete} onOpenChange={() => setMenuToDelete(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-headline">Hapus Menu ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Hidangan <strong>{menuToDelete?.name}</strong> akan dihapus dari sistem secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-full px-6"
            >
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
