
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
  X,
  Edit2,
  Menu,
  Utensils,
  Settings,
  DollarSign,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { useUser, useAuth, useFirestore, useStorage, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, query, orderBy, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function BookingMenuManagementPage() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  
  const [newMenu, setNewMenu] = useState({ name: '', description: '', price: '', categoryId: 'makanan' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [editingMenu, setEditingMenu] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '', categoryId: 'makanan' });
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuToDelete, setMenuToDelete] = useState<{id: string, name: string} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.email?.toLowerCase() === 'admin.ambara@gmail.com';

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const menuQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'bookingMenuItems'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: menuItems, isLoading: menuLoading } = useCollection(menuQuery);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (file) {
      if (isEdit) {
        setEditFile(file);
        setEditPreviewUrl(URL.createObjectURL(file));
      } else {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  const clearFileSelection = (isEdit = false) => {
    if (isEdit) {
      setEditFile(null);
      setEditPreviewUrl(null);
      if (editFileInputRef.current) editFileInputRef.current.value = '';
    } else {
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast({ variant: "destructive", title: "Akses Ditolak", description: "Hanya Admin yang dapat mengelola menu." });
      return;
    }
    if (!selectedFile) {
      toast({ variant: "destructive", title: "Foto Wajib", description: "Silakan pilih foto menu." });
      return;
    }
    setIsSubmitting(true);
    try {
      const storageRef = ref(storage, `booking-menu/${Date.now()}-${selectedFile.name}`);
      const uploadResult = await uploadBytes(storageRef, selectedFile);
      const downloadUrl = await getDownloadURL(uploadResult.ref);
      
      const menuData = {
        name: newMenu.name,
        imageUrl: downloadUrl,
        description: newMenu.description,
        price: Number(newMenu.price),
        categoryId: newMenu.categoryId,
        isAvailable: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'bookingMenuItems'), menuData);
      setNewMenu({ name: '', description: '', price: '', categoryId: 'makanan' });
      clearFileSelection();
      toast({ title: "Berhasil", description: `${newMenu.name} ditambahkan ke Daftar Menu.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Gagal", description: "Terjadi kesalahan." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (menu: any) => {
    setEditingMenu(menu);
    setEditForm({ 
      name: menu.name, 
      description: menu.description, 
      price: menu.price.toString(), 
      categoryId: menu.categoryId || 'makanan' 
    });
    setEditPreviewUrl(menu.imageUrl);
    setEditFile(null);
  };

  const handleUpdateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !editingMenu) return;
    setIsSubmitting(true);
    try {
      let finalImageUrl = editingMenu.imageUrl;
      if (editFile) {
        const storageRef = ref(storage, `booking-menu/${Date.now()}-${editFile.name}`);
        const uploadResult = await uploadBytes(storageRef, editFile);
        finalImageUrl = await getDownloadURL(uploadResult.ref);
      }
      await updateDoc(doc(db, 'bookingMenuItems', editingMenu.id), {
        name: editForm.name,
        description: editForm.description,
        price: Number(editForm.price),
        categoryId: editForm.categoryId,
        imageUrl: finalImageUrl,
        updatedAt: serverTimestamp()
      });
      setEditingMenu(null);
      toast({ title: "Berhasil", description: "Menu telah diperbarui." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Gagal", description: "Terjadi kesalahan." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!menuToDelete || !isAdmin) return;
    deleteDoc(doc(db, 'bookingMenuItems', menuToDelete.id))
      .then(() => toast({ title: "Dihapus", description: `${menuToDelete.name} telah dihapus.` }))
      .finally(() => setMenuToDelete(null));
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
      <Link href="/staff/booking-menu" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
        <Utensils className="w-5 h-5" />
        <span className="font-medium">Daftar Menu</span>
      </Link>
      <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Pizza className="w-5 h-5" />
        <span>Menu Unggulan</span>
      </Link>
      <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Grid className="w-5 h-5" />
        <span>Meja Reservasi</span>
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
                  <Link href="/staff/booking-menu" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
                    <Utensils className="w-5 h-5" />
                    <span className="font-medium">Daftar Menu</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/menu" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Pizza className="w-5 h-5" />
                    <span>Menu Unggulan</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Grid className="w-5 h-5" />
                    <span>Meja Reservasi</span>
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
        <header className="mb-10 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline">Daftar Menu Booking</h1>
            <p className="text-muted-foreground text-sm">Inventaris makanan/minuman yang dapat dipesan saat pelanggan melakukan reservasi.</p>
          </div>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            {isAdmin ? (
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Tambah Menu
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddMenu} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nama Menu</Label>
                      <Input 
                        id="name"
                        placeholder="Cth: Nasi Goreng Spesial" 
                        value={newMenu.name}
                        onChange={(e) => setNewMenu({...newMenu, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="price">Harga (Rp)</Label>
                        <Input 
                          id="price"
                          type="number"
                          placeholder="Cth: 25000" 
                          value={newMenu.price}
                          onChange={(e) => setNewMenu({...newMenu, price: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Kategori</Label>
                        <Select value={newMenu.categoryId} onValueChange={(val) => setNewMenu({...newMenu, categoryId: val})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="paket">Paket</SelectItem>
                            <SelectItem value="makanan">Makanan</SelectItem>
                            <SelectItem value="minuman">Minuman</SelectItem>
                            <SelectItem value="dessert">Dessert</SelectItem>
                            <SelectItem value="tambahan">Tambahan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Foto Menu</Label>
                      {!previewUrl ? (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-secondary/30 transition-all"
                        >
                          <Upload className="w-5 h-5 text-primary" />
                          <p className="text-[10px] text-muted-foreground">Pilih foto</p>
                        </div>
                      ) : (
                        <div className="relative group rounded-xl overflow-hidden border border-border h-32 w-full">
                          <Image src={previewUrl} alt="Preview" fill className="object-cover" unoptimized />
                          <button type="button" onClick={() => clearFileSelection()} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"><X className="w-3 h-3" /></button>
                        </div>
                      )}
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Keterangan Singkat</Label>
                      <Textarea 
                        id="description"
                        className="min-h-[80px]"
                        value={newMenu.description}
                        onChange={(e) => setNewMenu({...newMenu, description: e.target.value})}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full btn-accent font-bold" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Simpan Menu"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="p-8 bg-secondary/20 rounded-2xl border-2 border-dashed border-border text-center">
                <ShieldCheck className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="font-bold mb-1 text-sm">Akses Terbatas</h3>
                <p className="text-[10px] text-muted-foreground">Hanya Admin yang dapat mengelola inventaris menu.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid sm:grid-cols-2 gap-4">
              {menuLoading ? (
                <div className="col-span-full py-20 text-center flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : menuItems && menuItems.length > 0 ? (
                menuItems.map((item: any) => (
                  <Card key={item.id} className="group hover:border-accent transition-all relative border-border shadow-sm overflow-hidden flex flex-col">
                    <div className="relative h-40 w-full">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
                      <div className="absolute top-2 left-2 flex gap-1">
                        <Badge className="bg-white/90 text-primary hover:bg-white text-[9px] uppercase">{item.categoryId}</Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {isAdmin && (
                          <>
                            <Button variant="secondary" size="icon" onClick={() => handleEditClick(item)} className="rounded-full h-8 w-8"><Edit2 className="w-4 h-4" /></Button>
                            <Button variant="destructive" size="icon" onClick={() => setMenuToDelete({id: item.id, name: item.name})} className="rounded-full h-8 w-8"><Trash2 className="w-4 h-4" /></Button>
                          </>
                        )}
                      </div>
                    </div>
                    <CardHeader className="p-4 flex flex-row items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg font-headline font-bold text-primary">{item.name}</CardTitle>
                        <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                      </div>
                      <p className="font-bold text-sm text-accent-foreground shrink-0">Rp {item.price?.toLocaleString('id-ID')}</p>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground">Belum ada menu dalam daftar.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Dialog open={!!editingMenu} onOpenChange={(open) => !open && setEditingMenu(null)}>
        <DialogContent className="max-w-md w-[95vw] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-headline">Edit Menu</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateMenu} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nama Menu</Label>
              <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="edit-price">Harga (Rp)</Label>
                <Input id="edit-price" type="number" value={editForm.price} onChange={(e) => setEditForm({...editForm, price: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={editForm.categoryId} onValueChange={(val) => setEditForm({...editForm, categoryId: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paket">Paket</SelectItem>
                    <SelectItem value="makanan">Makanan</SelectItem>
                    <SelectItem value="minuman">Minuman</SelectItem>
                    <SelectItem value="dessert">Dessert</SelectItem>
                    <SelectItem value="tambahan">Tambahan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Foto Menu</Label>
              <div className="relative group rounded-xl overflow-hidden border border-border h-32 w-full bg-muted">
                {editPreviewUrl && <Image src={editPreviewUrl} alt="Preview" fill className="object-cover" unoptimized />}
                <div onClick={() => editFileInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                  <Upload className="w-6 h-6 text-white" />
                </div>
              </div>
              <input type="file" ref={editFileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, true)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Keterangan</Label>
              <Textarea id="edit-description" value={editForm.description} onChange={(e) => setEditForm({...editForm, description: e.target.value})} required />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingMenu(null)} className="flex-1 rounded-full">Batal</Button>
              <Button type="submit" className="flex-1 btn-accent rounded-full font-bold" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!menuToDelete} onOpenChange={() => setMenuToDelete(null)}>
        <AlertDialogContent className="w-[90vw] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Menu?</AlertDialogTitle>
            <AlertDialogDescription>Hidangan <strong>{menuToDelete?.name}</strong> akan dihapus permanen.</AlertDialogDescription>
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
