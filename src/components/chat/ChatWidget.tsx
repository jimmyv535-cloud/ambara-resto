
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, Send, Bot } from 'lucide-react';
import { aiChatbotCustomerService } from '@/ai/flows/ai-chatbot-customer-service';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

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
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-medium">Asisten Ambara</span>
            </div>
            <button onClick={() => setIsOpen(false)}><X className="w-5 h-5" /></button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "max-w-[80%] rounded-2xl p-3 text-sm",
                  msg.role === 'user' 
                    ? "bg-accent text-accent-foreground self-end" 
                    : "bg-secondary text-foreground self-start"
                )}>
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div className="bg-secondary text-foreground self-start rounded-2xl p-3 text-sm animate-pulse">
                  Sedang mengetik...
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border flex gap-2">
            <input
              type="text"
              className="flex-1 bg-secondary border-none rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-accent outline-none"
              placeholder="Tulis pesan..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button size="icon" className="rounded-full btn-accent" onClick={handleSend} disabled={isLoading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 rounded-full shadow-2xl btn-accent hover:scale-110 transition-transform flex items-center justify-center p-0"
        >
          <MessageSquare className="w-7 h-7" />
        </Button>
      )}
    </div>
  );
}
