'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, Send } from 'lucide-react';
import { aiChatbotCustomerService } from '@/ai/flows/ai-chatbot-customer-service';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import Image from 'next/image';

type Message = {
  role: 'user' | 'bot';
  text: string;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Halo! Saya asisten virtual Ambara Resto. Ada yang bisa saya bantu hari ini?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const botIconUrl = "https://i.imgur.com/i3zW9C5.png";

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const result = await aiChatbotCustomerService({ question: userMsg });
      setMessages(prev => [...prev, { role: 'bot', text: result.answer }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Maaf, saya sedang mengalami kendala teknis. Silakan hubungi kami via WhatsApp.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      {isOpen ? (
        <div className="w-80 sm:w-96 h-[500px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
          <div className="bg-primary p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white border border-white/20">
                <Image 
                  src={botIconUrl} 
                  alt="Asisten Ambara" 
                  fill 
                  className="object-contain p-0.5"
                />
              </div>
              <span className="font-medium">Asisten Ambara</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
              <X className="w-5 h-5" />
            </button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "max-w-[80%] rounded-2xl p-3 text-sm flex gap-2 items-start",
                  msg.role === 'user' 
                    ? "bg-accent text-accent-foreground self-end rounded-tr-none" 
                    : "bg-secondary text-foreground self-start rounded-tl-none"
                )}>
                  {msg.role === 'bot' && (
                    <div className="relative w-5 h-5 rounded-full overflow-hidden bg-white shrink-0 mt-0.5 hidden sm:block">
                      <Image src={botIconUrl} alt="Bot" fill className="object-contain" />
                    </div>
                  )}
                  <span>{msg.text}</span>
                </div>
              ))}
              {isLoading && (
                <div className="bg-secondary text-foreground self-start rounded-2xl p-3 text-sm animate-pulse flex gap-2 items-center">
                   <div className="relative w-5 h-5 rounded-full overflow-hidden bg-white shrink-0">
                    <Image src={botIconUrl} alt="Bot" fill className="object-contain" />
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
              placeholder="Tulis pesan..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button size="icon" className="rounded-full btn-accent shadow-sm" onClick={handleSend} disabled={isLoading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 rounded-full shadow-2xl btn-accent hover:scale-110 transition-transform flex items-center justify-center p-0 border-4 border-white overflow-hidden"
        >
          <div className="relative w-full h-full">
            <Image 
              src={botIconUrl} 
              alt="Chat" 
              fill 
              className="object-contain p-2"
            />
          </div>
        </Button>
      )}
    </div>
  );
}
