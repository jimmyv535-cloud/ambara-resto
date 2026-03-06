'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { CalendarIcon, User, Phone, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import React from 'react';

export default function BookingPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const [date, setDate] = useState<Date>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    guests: '2',
    time: '19:00'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !formData.name || !formData.phone) {
      toast({
        title: "Data tidak lengkap",
        description: "Harap isi semua kolom wajib.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    const bookingData = {
      name: formData.name,
      phone: formData.phone,
      date: format(date, 'yyyy-MM-dd'),
      time: formData.time,
      guests: parseInt(formData.guests),
      tableId: 'General',
      status: 'Pending',
      createdAt: serverTimestamp()
    };

    try {
      const bookingsRef = collection(db, 'bookings');
      addDoc(bookingsRef, bookingData)
        .catch(async (error) => {
          const permissionError = new FirestorePermissionError({
            path: 'bookings',
            operation: 'create',
            requestResourceData: bookingData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      const message = `Halo Ambara Resto, saya ingin konfirmasi reservasi:
Nama: ${formData.name}
Tanggal: ${format(date, 'EEEE, d MMMM yyyy', { locale: id })}
Waktu: ${formData.time}
Jumlah Orang: ${formData.guests} orang`;

      const waUrl = `https://wa.me/+6285117218122?text=${encodeURIComponent(message)}`;
      
      toast({
        title: "Reservasi Berhasil",
        description: "Data telah disimpan. Anda akan diarahkan ke WhatsApp untuk konfirmasi.",
      });

      setTimeout(() => {
        window.open(waUrl, '_blank');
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

  const timeOptions = ["11:00", "13:00", "15:00", "17:00", "19:00", "21:00"];
  const guestOptions = Array.from({ length: 20 }, (_, i) => i + 1);

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold gold-text mb-4">Reservasi Meja</h1>
          <p className="text-muted-foreground">Lengkapi detail reservasi Anda di bawah ini.</p>
        </div>

        <div className="max-w-xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-2xl border border-border shadow-sm">
            <div className="space-y-4">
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
            </div>

            <Button type="submit" className="w-full btn-accent h-12 text-lg shadow-md" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Konfirmasi & WhatsApp"}
            </Button>
            
            <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
              Data Anda akan tersimpan di sistem kami dan kami akan menghubungi via WhatsApp untuk validasi meja.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}