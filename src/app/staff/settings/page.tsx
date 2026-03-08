
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  LogOut, 
  CalendarDays,
  Grid,
  Loader2,
  Pizza,
  Settings,
  Menu,
  Save,
  CheckCircle2,
  Utensils,
  EyeOff
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import React from 'react';

export default function StaffSettingsPage() {
  const { user, isLoading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMenuSelection, setShowMenuSelection] = useState(false);
  const [hideReservationButtons, setHideReservationButtons] = useState(false);

  // Fetch Booking Configuration
  const configRef = React.useMemo(() => doc(db, 'settings', 'booking'), [db]);
  const { data: config, isLoading: configLoading } = useDoc(configRef);

  useEffect(() => {
    if (config) {
      setShowMenuSelection(config.showMenuSelection ?? false);
      setHideReservationButtons(config.hideReservationButtons ?? false);
    }
  }, [config]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/staff/login');
    }
  }, [user, authLoading, router]);

  const isAdminOrManager = user?.email?.toLowerCase() === 'admin.ambara@gmail.com' || 
                          user?.email?.toLowerCase().includes('manager');

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/staff/login');
  };

  const handleSaveSettings = async () => {
    if (!isAdminOrManager) {
      toast({
        variant: "destructive",
        title: "Akses Ditolak",
        description: "Hanya Admin atau Manager yang dapat mengubah pengaturan.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await setDoc(configRef, { 
        showMenuSelection,
        hideReservationButtons 
      }, { merge: true });
      toast({
        title: "Pengaturan Disimpan",
        description: "Konfigurasi sistem telah diperbarui.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan",
        description: "Terjadi kesalahan teknis.",
      });
    } finally {
      setIsSubmitting(false);
    }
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
      <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
        <Grid className="w-5 h-5" />
        <span>Meja Reservasi</span>
      </Link>
      <Link href="/staff/settings" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
        <Settings className="w-5 h-5" />
        <span className="font-medium">Pengaturan</span>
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
                  <Link href="/staff/tables" className="flex items-center gap-3 p-3 text-muted-foreground hover:bg-secondary rounded-xl transition-all">
                    <Grid className="w-5 h-5" />
                    <span>Meja Reservasi</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/staff/settings" className="flex items-center gap-3 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/20">
                    <Settings className="w-5 h-5" />
                    <span className="font-medium">Pengaturan</span>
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
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground font-headline">Pengaturan Sistem</h1>
          <p className="text-muted-foreground text-sm">Kelola fitur dan konfigurasi aplikasi Ambara Resto.</p>
        </header>

        <div className="max-w-2xl space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-primary" /> Konfigurasi Reservasi
              </CardTitle>
              <CardDescription>
                Atur alur dan tampilan tombol reservasi pada website utama.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl border border-border">
                <div className="space-y-0.5">
                  <Label className="text-base">Fitur Pilih Menu</Label>
                  <p className="text-xs text-muted-foreground">
                    Jika aktif, pelanggan akan diarahkan ke halaman menu saat booking.
                  </p>
                </div>
                <Switch 
                  checked={showMenuSelection} 
                  onCheckedChange={setShowMenuSelection} 
                  disabled={!isAdminOrManager}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl border border-border">
                <div className="space-y-0.5">
                  <Label className="text-base">Sembunyikan Tombol Reservasi</Label>
                  <p className="text-xs text-muted-foreground">
                    Menyembunyikan menu "Reservasi Sekarang" dan "Pesan Meja Sekarang" dari website.
                  </p>
                </div>
                <Switch 
                  checked={hideReservationButtons} 
                  onCheckedChange={setHideReservationButtons} 
                  disabled={!isAdminOrManager}
                />
              </div>

              {!isAdminOrManager && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-xs flex items-start gap-2">
                  <Settings className="w-4 h-4 shrink-0 mt-0.5" />
                  Hanya akun Admin atau Manager yang diizinkan mengubah pengaturan ini.
                </div>
              )}

              <Button 
                onClick={handleSaveSettings} 
                className="w-full btn-accent font-bold h-12"
                disabled={isSubmitting || !isAdminOrManager || configLoading}
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Simpan Perubahan
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
