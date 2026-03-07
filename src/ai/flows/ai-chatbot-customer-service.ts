
'use server';
/**
 * @fileOverview This file implements a Genkit flow for an AI Chatbot Customer Service.
 * The chatbot answers common questions about Ambara Resto like opening hours, menu, and location.
 *
 * - aiChatbotCustomerService - A function that handles user questions and provides answers.
 * - AIChatbotCustomerServiceInput - The input type for the aiChatbotCustomerService function.
 * - AIChatbotCustomerServiceOutput - The return type for the aiChatbotCustomerService function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatbotCustomerServiceInputSchema = z.object({
  question: z.string().describe('The user\'s question for the Ambara Resto chatbot.'),
});
export type AIChatbotCustomerServiceInput = z.infer<typeof AIChatbotCustomerServiceInputSchema>;

const AIChatbotCustomerServiceOutputSchema = z.object({
  answer: z.string().describe('The chatbot\'s answer to the user\'s question.'),
});
export type AIChatbotCustomerServiceOutput = z.infer<typeof AIChatbotCustomerServiceOutputSchema>;

// Pengetahuan lokal untuk fallback jika AI mengalami kendala/limit
const getLocalAnswer = (question: string): string | null => {
  const q = question.toLowerCase();
  
  if (q.includes('booking') || q.includes('reservasi') || q.includes('pesan meja') || q.includes('tempat')) {
    return 'Untuk reservasi online di Ambara Resto, silakan kunjungi halaman resmi kami di: https://ambararesto.vercel.app/booking. Setelah mengisi form, Anda akan diarahkan ke WhatsApp untuk validasi.';
  }
  
  if (q.includes('whatsapp') || q.includes('wa') || q.includes('nomor') || q.includes('kontak') || q.includes('hubungi')) {
    return 'Anda dapat menghubungi layanan WhatsApp kami secara langsung di: wa.me/+6285117218122. Kami siap membantu Anda!';
  }
  
  if (q.includes('lokasi') || q.includes('alamat') || q.includes('dimana') || q.includes('daerah')) {
    return 'Ambara Resto berlokasi di Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151. Dekat dengan area wisata Baturaden.';
  }
  
  if (q.includes('jam') || q.includes('buka') || q.includes('tutup') || q.includes('operasional')) {
    return 'Ambara Resto buka setiap hari mulai pukul 11:00 hingga 23:00 WIB. Kami tunggu kedatangan Anda!';
  }
  
  if (q.includes('menu') || q.includes('makan') || q.includes('minum') || q.includes('harga')) {
    return 'Kami menyajikan hidangan tradisional modern premium. Anda bisa melihat menu pilihan kami di halaman utama website atau langsung ke restoran.';
  }

  return null;
};

export async function aiChatbotCustomerService(
  input: AIChatbotCustomerServiceInput
): Promise<AIChatbotCustomerServiceOutput> {
  try {
    // Coba gunakan AI terlebih dahulu
    return await aiChatbotCustomerServiceFlow(input);
  } catch (error) {
    // Jika AI gagal (limit/api key bermasalah), gunakan fallback lokal
    const fallback = getLocalAnswer(input.question);
    
    if (fallback) {
      return { answer: fallback };
    }
    
    // Jika tidak ada kata kunci yang cocok, berikan jawaban default yang sopan
    return { 
      answer: 'Maaf, sistem AI kami sedang sibuk. Untuk bantuan cepat, silakan hubungi WhatsApp kami di wa.me/+6285117218122 atau kunjungi https://ambararesto.vercel.app/booking untuk reservasi.' 
    };
  }
}

const chatbotPrompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: {schema: AIChatbotCustomerServiceInputSchema},
  output: {schema: AIChatbotCustomerServiceOutputSchema},
  system: `Anda adalah asisten chatbot layanan pelanggan untuk Ambara Resto yang bernama "Asisten Ambara". Tugas Anda adalah menjawab pertanyaan pengunjung dengan ramah, akurat, dan sangat membantu.

Informasi Utama Ambara Resto:
- Konsep: Restoran tradisional modern (elegan & hangat).
- Jam Buka: 11:00 - 23:00 WIB setiap hari.
- Lokasi: Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151.
- WhatsApp Layanan: wa.me/+6285117218122 (Gunakan persis format ini agar bisa diklik).
- Halaman Booking Online: https://ambararesto.vercel.app/booking (Gunakan link ini).

Instruksi Khusus:
1. Jika pengguna bertanya tentang cara booking, pemesanan, atau reservasi, WAJIB memberikan link: https://ambararesto.vercel.app/booking.
2. Jika pengguna bertanya tentang nomor telepon, WhatsApp, atau kontak yang bisa dihubungi, WAJIB memberikan link: wa.me/+6285117218122.
3. Selalu tulis link secara lengkap agar sistem bisa mengubahnya menjadi link yang dapat diklik.
4. Jawablah dalam Bahasa Indonesia yang sopan.`,
  prompt: `Pertanyaan pengguna: {{{question}}}`,
});

const aiChatbotCustomerServiceFlow = ai.defineFlow(
  {
    name: 'aiChatbotCustomerServiceFlow',
    inputSchema: AIChatbotCustomerServiceInputSchema,
    outputSchema: AIChatbotCustomerServiceOutputSchema,
  },
  async (input) => {
    const {output} = await chatbotPrompt(input);
    return output!;
  }
);
