'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';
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
        description: "Selamat datang kembali, Staf Ambara.",
      });
      router.push('/staff/dashboard');
    } catch (error: any) {
      let message = "Terjadi kesalahan saat login.";
      
      // Handle specific Firebase Auth errors
      switch (error.code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          message = "Email atau kata sandi salah. Silakan periksa kembali.";
          break;
        case 'auth/operation-not-allowed':
          message = "Login Email/Password belum diaktifkan di Firebase Console.";
          break;
        case 'auth/too-many-requests':
          message = "Terlalu banyak percobaan login. Silakan coba lagi nanti.";
          break;
        case 'auth/network-request-failed':
          message = "Koneksi internet bermasalah. Periksa jaringan Anda.";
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
    <main className="min-h-screen flex items-center justify-center p-6 bg-secondary/30">
      <div className="w-full max-w-md bg-card p-10 rounded-3xl border border-border shadow-xl">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex flex-col items-center gap-4 mb-6 group">
            <div className="relative w-20 h-20 overflow-hidden rounded-2xl shadow-lg transition-transform group-hover:scale-105">
              <Image 
                src="https://i.imgur.com/x6SPOOI.png" 
                alt="Ambara Resto Logo" 
                fill
                className="object-contain bg-white"
              />
            </div>
            <span className="font-headline text-3xl font-bold text-primary">Ambara</span>
          </Link>
          <h1 className="text-2xl font-bold">Akses Staf</h1>
          <p className="text-muted-foreground text-sm mt-2">Silakan masuk untuk mengelola reservasi.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email Pegawai</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input 
                id="email"
                type="email"
                className="flex h-10 w-full rounded-md border border-input bg-background px-10 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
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
              <input 
                id="password"
                type={showPassword ? "text" : "password"}
                className="flex h-10 w-full rounded-md border border-input bg-background px-10 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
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
          <p className="text-xs text-muted-foreground">
            Akses terbatas hanya untuk Owner, Manager, Admin, dan Kasir Ambara Resto.
          </p>
        </div>
      </div>
    </main>
  );
}
