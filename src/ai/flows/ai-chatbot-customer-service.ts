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
    return 'Untuk reservasi online di Ambara Resto, silakan kunjungi link resmi kami di: https://ambararesto.vercel.app/booking. Setelah mengisi form, Anda akan diarahkan ke WhatsApp untuk konfirmasi.';
  }
  
  if (q.includes('whatsapp') || q.includes('wa') || q.includes('nomor') || q.includes('kontak') || q.includes('hubungi')) {
    return 'Anda dapat menghubungi layanan pelanggan Ambara Resto melalui WhatsApp di: https://wa.me/6285117218122. Kami siap membantu Anda!';
  }
  
  if (q.includes('lokasi') || q.includes('alamat') || q.includes('dimana') || q.includes('daerah')) {
    return 'Ambara Resto berlokasi di Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151. Anda bisa melihat peta lengkapnya di halaman utama kami.';
  }
  
  if (q.includes('jam') || q.includes('buka') || q.includes('tutup') || q.includes('operasional')) {
    return 'Ambara Resto buka setiap hari mulai pukul 11:00 hingga 23:00 WIB. Kami tunggu kedatangan Anda!';
  }
  
  if (q.includes('menu') || q.includes('makan') || q.includes('minum') || q.includes('harga')) {
    return 'Kami menyajikan berbagai hidangan tradisional modern yang lezat. Anda bisa melihat menu pilihan kami di: https://ambararesto.vercel.app/#menu';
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
      answer: 'Maaf, sistem AI kami sedang sibuk. Namun, untuk pertanyaan umum: \n- Booking Online: https://ambararesto.vercel.app/booking \n- WhatsApp: https://wa.me/6285117218122 \n- Jam Buka: 11:00 - 23:00 WIB.' 
    };
  }
}

const chatbotPrompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: {schema: AIChatbotCustomerServiceInputSchema},
  output: {schema: AIChatbotCustomerServiceOutputSchema},
  system: `Anda adalah asisten chatbot layanan pelanggan untuk Ambara Resto yang bernama "Asisten Ambara". Tugas Anda adalah menjawab pertanyaan pengunjung dengan ramah, akurat, dan membantu dalam bahasa Indonesia.

Informasi Lengkap Ambara Resto:
- Nama: Ambara Resto.
- Konsep: Restoran tradisional modern dengan suasana elegan dan hangat.
- Jam Operasional: Setiap hari 11:00 - 23:00 WIB.
- Lokasi: Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151.
- Reservasi Online: Berikan link lengkap: https://ambararesto.vercel.app/booking.
- Kontak WhatsApp: Berikan link lengkap: https://wa.me/6285117218122.
- Media Sosial: Instagram @ambara.resto.

Instruksi Khusus:
1. Jika ditanya tentang cara booking, pemesanan online, atau di mana bisa memesan, WAJIB memberikan link: https://ambararesto.vercel.app/booking.
2. Jika ditanya tentang kontak, nomor HP, atau WhatsApp yang bisa dihubungi, WAJIB memberikan link WhatsApp: https://wa.me/6285117218122.
3. Gunakan bahasa yang sopan dan profesional.
4. Pastikan link selalu ditulis lengkap agar bisa diklik oleh pengguna.`,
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