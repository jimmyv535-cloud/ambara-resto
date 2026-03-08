'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue,
  SelectSeparator 
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  CalendarIcon, 
  User, 
  Phone, 
  Clock, 
  Users, 
  ChevronRight, 
  Utensils, 
  Minus, 
  Plus, 
  ShoppingCart, 
  ArrowLeft, 
  Loader2,
  StickyNote,
  Filter,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc, query, orderBy, where } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from 'next/image';
import React from 'react';

export default function BookingPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const router = useRouter();
  const [date, setDate] = useState<Date>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<'details' | 'menu'>('details');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFullDialog, setShowFullDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    guests: '2',
    time: '19:00',
    notes: ''
  });
  const [selectedItems, setSelectedItems] = useState<Record<string, { name: string, quantity: number, price: number }>>({});

  // Fetch Tables to check availability
  const tablesQuery = useMemoFirebase(() => query(collection(db, 'tables'), where('isActive', '==', true)), [db]);
  const { data: tables } = useCollection(tablesQuery);

  // Fetch Bookings for selected date to check availability
  const specificDateStr = date ? format(date, 'yyyy-MM-dd') : null;
  
  const bookingsQuery = useMemoFirebase(() => {
    if (!specificDateStr) return null;
    return query(collection(db, 'bookings'), where('date', '==', specificDateStr));
  }, [db, specificDateStr]);
  const { data: existingBookings } = useCollection(bookingsQuery);

  // Availability Logic - Enhanced to detect shared capacity
  const availabilityInfo = useMemo(() => {
    if (!tables || !specificDateStr) return null;
    
    // 1. Total Restaurant Capacity
    const totalGuestCapacity = tables.reduce((sum, t) => sum + (t.capacity || 4), 0);
    
    // 2. Calculate Occupied Capacity on this date
    let occupiedGuestCapacity = 0;
    
    existingBookings?.forEach(b => {
      if (b.status !== 'Cancelled') {
        occupiedGuestCapacity += (b.guests || 0);
      }
    });

    const requestedGuests = parseInt(formData.guests);
    const availableCapacity = Math.max(0, totalGuestCapacity - occupiedGuestCapacity);
    
    // The request is insufficient if:
    // requested guests > available capacity
    const isInsufficient = requestedGuests > availableCapacity;
    
    return {
      availableGuestCapacity: availableCapacity,
      isInsufficient
    };
  }, [tables, existingBookings, specificDateStr, formData.guests]);

  // Fetch Booking Configuration
  const configRef = useMemoFirebase(() => doc(db, 'settings', 'booking'), [db]);
  const { data: bookingConfig } = useDoc(configRef);
  const showMenuSelection = bookingConfig?.showMenuSelection ?? false;

  // Fetch Booking Menu Items
  const menuQuery = useMemoFirebase(() => query(collection(db, 'bookingMenuItems'), orderBy('name', 'asc')), [db]);
  const { data: menuItems, isLoading: menuLoading } = useCollection(menuQuery);

  // Filter menu items by category
  const filteredMenuItems = useMemo(() => {
    if (!menuItems) return [];
    if (!selectedCategory) return menuItems;
    return menuItems.filter(item => item.categoryId?.toLowerCase() === selectedCategory.toLowerCase());
  }, [menuItems, selectedCategory]);

  // Get unique categories from menu items
  const categories = useMemo(() => {
    if (!menuItems) return [];
    const uniqueCats = Array.from(new Set(menuItems.map(item => item.categoryId))).filter(Boolean);
    return uniqueCats.sort();
  }, [menuItems]);

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !formData.name || !formData.phone) {
      toast({
        title: "Data tidak lengkap",
        description: "Harap isi semua kolom wajib.",
        variant: "destructive"
      });
      return;
    }

    // Explicit block if tables or capacity are full
    if (availabilityInfo?.isInsufficient) {
      setShowFullDialog(true);
      return;
    }

    if (showMenuSelection) {
      setStep('menu');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finalizeBooking();
    }
  };

  const finalizeBooking = async () => {
    setIsSubmitting(true);

    const itemsList = Object.values(selectedItems).filter(item => item.quantity > 0);
    const totalPrice = itemsList.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const bookingData = {
      name: formData.name,
      phone: formData.phone,
      date: specificDateStr,
      time: formData.time,
      guests: parseInt(formData.guests),
      notes: formData.notes,
      tableId: 'General',
      status: 'Pending',
      selectedItems: itemsList,
      totalPrice: totalPrice,
      createdAt: serverTimestamp()
    };

    try {
      const bookingsRef = collection(db, 'bookings');
      await addDoc(bookingsRef, bookingData)
        .catch(async (error) => {
          const permissionError = new FirestorePermissionError({
            path: 'bookings',
            operation: 'create',
            requestResourceData: bookingData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      let message = `Halo Ambara Resto, saya ingin konfirmasi reservasi:
Nama: ${formData.name}
Tanggal: ${date ? format(date, 'EEEE, d MMMM yyyy', { locale: id }) : ''}
Waktu: ${formData.time}
Jumlah Orang: ${formData.guests} orang`;

      if (formData.notes) {
        message += `\nCatatan: ${formData.notes}`;
      }

      if (itemsList.length > 0) {
        message += `\n\nPesanan Menu:\n` + itemsList.map(item => `- ${item.name} (${item.quantity}x) - Rp ${(item.price * item.quantity).toLocaleString('id-ID')}`).join('\n');
        message += `\n\nEstimasi Total: Rp ${totalPrice.toLocaleString('id-ID')}`;
      }

      const waUrl = `https://wa.me/+6285117218122?text=${encodeURIComponent(message)}`;
      
      toast({
        title: "Reservasi Berhasil",
        description: "Data telah disimpan. Anda akan diarahkan ke WhatsApp untuk konfirmasi.",
      });

      // Open WhatsApp and Redirect
      setTimeout(() => {
        window.open(waUrl, '_blank');
        router.push('/#jadwal');
        setIsSubmitting(false);
      }, 1500);

    } catch (error) {
      toast({
        title: "Gagal Menyimpan",
        description: "Terjadi kesalahan teknis. Silakan coba lagi.",
        variant: "destructive"
      });
      setIsSubmitting(false);
    }
  };

  const updateItemQuantity = (id: string, name: string, price: number, delta: number) => {
    setSelectedItems(prev => {
      const current = prev[id] || { name, quantity: 0, price };
      const newQuantity = Math.max(0, current.quantity + delta);
      if (newQuantity === 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: { ...current, quantity: newQuantity } };
    });
  };

  const totalItemsCount = Object.values(selectedItems).reduce((sum, item) => sum + item.quantity, 0);
  const totalItemsPrice = Object.values(selectedItems).reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const timeOptions = ["11:00", "13:00", "15:00", "17:00", "19:00", "21:00"];
  const guestOptions = Array.from({ length: 20 }, (_, i) => i + 1);

  // Helper component for the Capacity Alert to avoid duplication logic
  const CapacityAlert = () => (
    date && availabilityInfo && (
      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {availabilityInfo.isInsufficient ? (
          <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800 rounded-xl">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertTitle className="font-bold">Kapasitas Penuh</AlertTitle>
            <AlertDescription className="text-xs">
              Maaf, pada tanggal ini restoran sudah penuh. Kapasitas tersisa hanya untuk <strong>{availabilityInfo.availableGuestCapacity} orang</strong>.
              <br/><br/>
              Harap pilih tanggal lain atau hubungi kami melalui WhatsApp.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-xl border border-green-100 text-[10px] md:text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>Tersedia kapasitas untuk <strong>{availabilityInfo.availableGuestCapacity} tamu</strong> lagi.</span>
          </div>
        )}
      </div>
    )
  );

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold gold-text mb-4">
            {step === 'details' ? 'Reservasi Meja' : 'Pilih Menu Pilihan'}
          </h1>
          <p className="text-muted-foreground">
            {step === 'details' ? 'Lengkapi detail reservasi Anda di bawah ini.' : 'Tambahkan menu favorit Anda untuk disiapkan lebih awal.'}
          </p>
        </div>

        {step === 'details' ? (
          <div className="max-w-xl mx-auto">
            <form onSubmit={handleDetailsSubmit} className="space-y-6 bg-card p-8 rounded-2xl border border-border shadow-sm">
              <div className="space-y-4">
                {/* 1. Availability Alert (Top Position) */}
                <CapacityAlert />

                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground z-10" />
                    <Input 
                      id="name"
                      placeholder="Masukkan nama Anda" 
                      className="pl-10"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Nomor WhatsApp</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground z-10" />
                    <Input 
                      id="phone"
                      placeholder="0812xxxx" 
                      className="pl-10"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tanggal</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal h-10",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "dd/MM/yy") : <span>Pilih</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          initialFocus
                          disabled={(date) => date < new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Jam</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground z-10" />
                      <Select 
                        value={formData.time} 
                        onValueChange={(val) => setFormData({...formData, time: val})}
                      >
                        <SelectTrigger className="pl-10">
                          <SelectValue placeholder="Pilih Jam" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeOptions.map((time, idx) => (
                            <React.Fragment key={time}>
                              <SelectItem value={time} className="py-2.5 cursor-pointer">
                                {time} WIB
                              </SelectItem>
                              {idx < timeOptions.length - 1 && <SelectSeparator className="opacity-100" />}
                            </React.Fragment>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Jumlah Tamu</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground z-10" />
                    <Select 
                      value={formData.guests} 
                      onValueChange={(val) => setFormData({...formData, guests: val})}
                    >
                      <SelectTrigger className="pl-10">
                        <SelectValue placeholder="Pilih Jumlah Orang" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {guestOptions.map((num, idx) => (
                          <React.Fragment key={num}>
                            <SelectItem value={num.toString()} className="py-2.5 cursor-pointer">
                              {num} Orang
                            </SelectItem>
                            {idx < guestOptions.length - 1 && <SelectSeparator className="opacity-100" />}
                          </React.Fragment>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Catatan Tambahan (Opsional)</Label>
                  <div className="relative">
                    <StickyNote className="absolute left-3 top-3 w-4 h-4 text-muted-foreground z-10" />
                    <Textarea 
                      id="notes"
                      placeholder="Contoh: Alergi udang, butuh kursi bayi, dll." 
                      className="pl-10 min-h-[100px]"
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    />
                  </div>
                </div>

                {/* 2. Availability Alert (Below Notes Position) */}
                <CapacityAlert />
              </div>

              <Button 
                type="submit" 
                className={cn(
                  "w-full h-12 text-lg shadow-md font-bold transition-all",
                  availabilityInfo?.isInsufficient 
                    ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50" 
                    : "btn-accent"
                )} 
                disabled={isSubmitting || availabilityInfo?.isInsufficient}
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memproses...</>
                ) : (
                  showMenuSelection ? (
                    <>Lanjut ke Pilih Menu <ChevronRight className="ml-2 w-5 h-5" /></>
                  ) : (
                    <>Konfirmasi & WhatsApp <ChevronRight className="ml-2 w-5 h-5" /></>
                  )
                )}
              </Button>
            </form>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Button variant="ghost" onClick={() => setStep('details')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Detail
              </Button>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Estimasi Total</span>
                  <span className="text-xl font-headline font-bold text-primary">Rp {totalItemsPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                  <ShoppingCart className="w-4 h-4 text-primary" />
                  <span className="text-sm font-bold text-primary">{totalItemsCount} Menu</span>
                </div>
              </div>
            </div>

            {/* Category Filter Bar */}
            <div className="flex items-center gap-4 py-2 overflow-x-auto no-scrollbar border-b border-border mb-4">
              <div className="flex items-center gap-2 px-2 shrink-0 text-muted-foreground">
                <Filter className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Kategori:</span>
              </div>
              <Button 
                variant={selectedCategory === null ? "default" : "outline"} 
                size="sm" 
                className="rounded-full px-6 h-8 text-xs font-bold"
                onClick={() => setSelectedCategory(null)}
              >
                Semua
              </Button>
              {categories.map((cat) => (
                <Button 
                  key={cat} 
                  variant={selectedCategory === cat ? "default" : "outline"} 
                  size="sm" 
                  className="rounded-full px-6 h-8 text-xs font-bold capitalize"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuLoading ? (
                <div className="col-span-full py-20 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
                </div>
              ) : filteredMenuItems.length > 0 ? (
                filteredMenuItems.map((item: any) => (
                  <Card key={item.id} className="overflow-hidden group hover:border-accent transition-all duration-300 flex flex-col">
                    <div className="relative h-48 w-full">
                      <Image 
                        src={item.imageUrl} 
                        alt={item.name} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-white/90 text-primary hover:bg-white text-[9px] uppercase border-none shadow-sm">{item.categoryId}</Badge>
                      </div>
                    </div>
                    <div className="p-4 space-y-3 flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-headline font-bold text-lg leading-tight">{item.name}</h3>
                        <span className="text-sm font-bold text-primary shrink-0">Rp {item.price?.toLocaleString('id-ID')}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 h-8">{item.description}</p>
                      <div className="flex items-center justify-center pt-2 mt-auto">
                        <div className="flex items-center gap-4 bg-secondary rounded-full p-1 border">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-full hover:bg-background"
                            onClick={() => updateItemQuantity(item.id, item.name, item.price, -1)}
                          >
                            <div className="flex items-center justify-center">
                              <Minus className="w-3 h-3" />
                            </div>
                          </Button>
                          <span className="text-sm font-bold w-4 text-center">
                            {selectedItems[item.id]?.quantity || 0}
                          </span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-full hover:bg-background"
                            onClick={() => updateItemQuantity(item.id, item.name, item.price, 1)}
                          >
                            <div className="flex items-center justify-center">
                              <Plus className="w-3 h-3" />
                            </div>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground italic">Tidak ada menu ditemukan dalam kategori ini.</p>
                </div>
              )}
            </div>

            <div className="sticky bottom-8 left-0 right-0 flex justify-center z-50">
              <Button 
                onClick={finalizeBooking} 
                className="btn-accent h-14 px-12 text-xl shadow-2xl rounded-full flex items-center gap-3 font-bold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-6 w-6 animate-spin" /> Memproses...</>
                ) : (
                  <>
                    Konfirmasi & WhatsApp <ChevronRight className="w-6 h-6" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={showFullDialog} onOpenChange={setShowFullDialog}>
        <AlertDialogContent className="rounded-2xl border-2 border-red-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600 font-headline text-2xl">
              <AlertTriangle className="w-8 h-8" /> Kapasitas Penuh
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground mt-4">
              Maaf, pada tanggal <strong>{date ? format(date, 'EEEE, d MMMM yyyy', { locale: id }) : '-'}</strong>, restoran kami sudah tidak memiliki cukup kapasitas untuk <strong>{formData.guests} orang</strong>.
              <br /><br />
              Kapasitas yang tersisa hanya untuk <strong>{availabilityInfo?.availableGuestCapacity || 0} tamu</strong> lagi.
              <br /><br />
              Silakan pilih tanggal lain atau kurangi jumlah tamu Anda.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowFullDialog(false)} className="bg-red-600 hover:bg-red-700 text-white rounded-full px-8 font-bold">
              Tutup & Perbaiki
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
