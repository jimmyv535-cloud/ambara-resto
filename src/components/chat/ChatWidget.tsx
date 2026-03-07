'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Send, AlertCircle } from 'lucide-react';
import { aiChatbotCustomerService } from '@/ai/flows/ai-chatbot-customer-service';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import Image from 'next/image';

type Message = {
  role: 'user' | 'bot' | 'system';
  text: string;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Halo! Saya Asisten Ambara. Ada yang bisa saya bantu tentang reservasi atau menu kami hari ini?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const botIconUrl = "https://i.imgur.com/i3zW9C5.png";

  const renderText = (text: string) => {
    // Regex to match URLs starting with http://, https:// or wa.me/
    const urlRegex = /(https?:\/\/[^\s]+|wa\.me\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        let href = part;
        // Clean trailing punctuation if any (like a period at the end of a sentence)
        const cleanedPart = part.replace(/[.,!?;:]$/, '');
        if (cleanedPart.startsWith('wa.me/')) {
          href = `https://${cleanedPart}`;
        } else if (!cleanedPart.startsWith('http')) {
          href = `https://${cleanedPart}`;
        } else {
          href = cleanedPart;
        }
        return (
          <a 
            key={i} 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="underline font-bold text-primary hover:text-accent transition-colors break-all"
          >
            {cleanedPart}
          </a>
        );
      }
      return part;
    });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const result = await aiChatbotCustomerService({ question: userMsg });
      if (result && result.answer) {
        setMessages(prev => [...prev, { role: 'bot', text: result.answer }]);
      } else {
        throw new Error("No answer from AI");
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'system', 
        text: 'Maaf, Asisten Ambara sedang beristirahat sejenak (kendala koneksi). Silakan hubungi kami langsung via WhatsApp di https://wa.me/6285117218122 atau kunjungi https://ambararesto.vercel.app/#jadwal untuk cek status booking.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      {isOpen ? (
        <div className="w-80 sm:w-96 h-[500px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
          <div className="bg-[#863F24] p-4 flex items-center justify-between text-white border-none">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full overflow-hidden">
                <Image 
                  src={botIconUrl} 
                  alt="Asisten Ambara" 
                  fill 
                  className="object-cover"
                />
              </div>
              <span className="font-medium font-headline">Asisten Ambara</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
              <X className="w-5 h-5" />
            </button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "max-w-[85%] rounded-2xl p-3 text-sm flex gap-2 items-start",
                  msg.role === 'user' 
                    ? "bg-[#F2C334] text-[#1F1B1A] self-end rounded-tr-none font-medium" 
                    : msg.role === 'system'
                    ? "bg-red-50 text-red-800 border border-red-100 self-center text-center w-full max-w-full"
                    : "bg-secondary text-foreground self-start rounded-tl-none"
                )}>
                  {msg.role === 'bot' && (
                    <div className="relative w-5 h-5 rounded-full overflow-hidden shrink-0 mt-0.5 hidden sm:block">
                      <Image src={botIconUrl} alt="Bot" fill className="object-cover" />
                    </div>
                  )}
                  {msg.role === 'system' && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {renderText(msg.text)}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="bg-secondary text-foreground self-start rounded-2xl p-3 text-sm animate-pulse flex gap-2 items-center">
                   <div className="relative w-5 h-5 rounded-full overflow-hidden shrink-0">
                    <Image src={botIconUrl} alt="Bot" fill className="object-cover" />
                  </div>
                  Sedang mengetik...
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border flex gap-2 bg-background">
            <input
              type="text"
              className="flex-1 bg-secondary border-none rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-accent outline-none"
              placeholder="Tanya sesuatu..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button size="icon" className="rounded-full bg-[#F2C334] hover:bg-[#d9af2e] text-[#1F1B1A] shadow-sm" onClick={handleSend} disabled={isLoading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Button 
          onClick={() => setIsOpen(true)}
          className="w-20 h-20 md:w-40 md:h-40 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center p-0 overflow-hidden bg-transparent border-none ring-0 outline-none"
        >
          <div className="relative w-full h-full">
            <Image 
              src={botIconUrl} 
              alt="Chat" 
              fill 
              className="object-cover"
            />
          </div>
        </Button>
      )}
    </div>
  );
}
