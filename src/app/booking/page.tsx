
'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TableSelection3D } from '@/components/booking/TableSelection3D';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, User, Phone, Mail, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function BookingPage() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date>();
  const [tableId, setTableId] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    guests: '2',
    time: '19:00'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !tableId || !formData.name || !formData.phone) {
      toast({
        title: "Data tidak lengkap",
        description: "Harap isi semua kolom dan pilih meja.",
        variant: "destructive"
      });
      return;
    }

    const message = `Halo Ambara Resto, saya ingin konfirmasi reservasi:
Nama: ${formData.name}
Meja: ${tableId}
Tanggal: ${format(date, 'EEEE, d MMMM yyyy', { locale: id })}
Waktu: ${formData.time}
Jumlah Orang: ${formData.guests} orang`;

    const waUrl = `https://wa.me/+6285117218122?text=${encodeURIComponent(message)}`;
    
    toast({
      title: "Reservasi Berhasil",
      description: "Anda akan diarahkan ke WhatsApp untuk konfirmasi.",
    });

    window.open(waUrl, '_blank');
  };

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold gold-text mb-4">Reservasi Meja</h1>
          <p className="text-muted-foreground">Pilih meja favorit Anda melalui tour visual 3D kami.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left: 3D Tour */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm">1</span>
              Pilih Lokasi Meja
            </h2>
            <TableSelection3D onSelect={setTableId} />
            <div className="p-4 bg-secondary/50 rounded-xl text-sm border border-white/5">
              <p className="text-muted-foreground">
                <strong className="text-white">Tips:</strong> Klik pada objek meja di atas untuk memilih. Meja bulat adalah meja standar, meja persegi panjang adalah area VIP.
              </p>
            </div>
          </div>

          {/* Right: Form */}
          <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-2xl border border-white/5">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm">2</span>
              Detail Reservasi
            </h2>

            <div className="grid gap-4">
              <div className="space-y-2">
                <Label>Nama Lengkap</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Masukkan nama Anda" 
                    className="pl-10"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Nomor WhatsApp</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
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
                          "w-full justify-start text-left font-normal",
                          !date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP", { locale: id }) : <span>Pilih tanggal</span>}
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
                    <Clock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <select 
                      className="w-full h-10 rounded-md border border-input bg-background pl-10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                    >
                      <option value="11:00">11:00</option>
                      <option value="13:00">13:00</option>
                      <option value="17:00">17:00</option>
                      <option value="19:00">19:00</option>
                      <option value="21:00">21:00</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Jumlah Tamu</Label>
                <select 
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  value={formData.guests}
                  onChange={(e) => setFormData({...formData, guests: e.target.value})}
                >
                  <option value="1">1 Orang</option>
                  <option value="2">2 Orang</option>
                  <option value="4">4 Orang</option>
                  <option value="6">6+ Orang</option>
                </select>
              </div>

              {tableId && (
                <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20 flex justify-between items-center">
                  <span className="text-sm">Meja Terpilih:</span>
                  <span className="font-bold gold-text text-lg">{tableId}</span>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full btn-accent h-12 text-lg">
              Konfirmasi Via WhatsApp
            </Button>
            <p className="text-center text-[10px] text-muted-foreground">
              Dengan menekan tombol di atas, Anda akan diarahkan ke layanan WhatsApp kami.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
