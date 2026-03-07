'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, User, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';

export default function StaffLoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      toast({
        title: "Login Berhasil",
        description: "Selamat datang kembali di sistem Ambara Resto.",
      });
      router.push('/staff/dashboard');
    } catch (error: any) {
      let message = "Terjadi kesalahan saat login.";
      
      switch (error.code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          message = "Email atau kata sandi salah. Silakan periksa kembali.";
          break;
        case 'auth/too-many-requests':
          message = "Terlalu banyak percobaan login. Silakan coba lagi nanti.";
          break;
        default:
          message = error.message || "Gagal masuk ke sistem.";
      }

      toast({
        variant: "destructive",
        title: "Login Gagal",
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-secondary/30">
      <div className="w-full max-w-md bg-card p-10 rounded-3xl border border-border shadow-xl">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>
        </div>

        <div className="text-center mb-10">
          <div className="relative w-24 h-24 mx-auto mb-6 overflow-hidden rounded-2xl shadow-lg">
            <Image 
              src="https://i.imgur.com/x6SPOOI.png" 
              alt="Ambara Resto Logo" 
              fill
              className="object-contain bg-white p-2"
            />
          </div>
          <h1 className="text-2xl font-bold font-headline">Akses Staf</h1>
          <p className="text-muted-foreground text-sm mt-2">Silakan masuk untuk mengelola reservasi.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email Pegawai</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                id="email"
                type="email"
                className="pl-10" 
                placeholder="admin.ambara@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Kata Sandi</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                id="password"
                type={showPassword ? "text" : "password"}
                className="pl-10" 
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full btn-accent h-12 text-lg shadow-md" disabled={isLoading}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Masuk Sekarang"}
          </Button>
        </form>

        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-4">Akses Tersedia Untuk:</p>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
            <div className="bg-secondary/50 p-2 rounded-lg border border-border">Admin & Manager</div>
            <div className="bg-secondary/50 p-2 rounded-lg border border-border">Kasir 1 & 2</div>
          </div>
        </div>
      </div>
    </main>
  );
}
