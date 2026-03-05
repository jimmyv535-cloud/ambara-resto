
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UtensilsCrossed, Lock, User, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function StaffLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would validate credentials. 
    // For demo purposes, we redirect to dashboard.
    toast({
      title: "Login Berhasil",
      description: "Selamat datang kembali, Staf Ambara.",
    });
    router.push('/staff/dashboard');
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#1F1B1A]">
      <div className="w-full max-w-md bg-card p-10 rounded-3xl border border-white/5 shadow-2xl">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
            <div className="p-3 bg-primary rounded-xl">
              <UtensilsCrossed className="w-8 h-8 text-white" />
            </div>
            <span className="font-headline text-3xl font-bold gold-text">Ambara</span>
          </Link>
          <h1 className="text-2xl font-bold">Akses Staf</h1>
          <p className="text-muted-foreground text-sm mt-2">Silakan masuk untuk mengelola reservasi.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Username / ID Pegawai</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                id="username"
                className="pl-10 bg-secondary/50" 
                placeholder="staf_01"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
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
                className="pl-10 pr-10 bg-secondary/50" 
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-border bg-secondary" />
              <span className="text-muted-foreground">Ingat saya</span>
            </label>
            <button type="button" className="text-accent hover:underline">Lupa sandi?</button>
          </div>

          <Button type="submit" className="w-full btn-accent h-12 text-lg">
            Masuk Sekarang
          </Button>
        </form>

        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <p className="text-xs text-muted-foreground">
            Akses terbatas hanya untuk Owner, Manager, Admin, dan Kasir Ambara Resto.
          </p>
        </div>
      </div>
    </main>
  );
}
