'use server';
/**
 * @fileOverview This file implements a Genkit flow for an AI Chatbot Customer Service.
 * The chatbot answers common questions about Ambara Resto like opening hours, menu, and location.
 *
 * - aiChatbotCustomerService - A function that handles user questions and provides answers.
 * - AIChatbotCustomerServiceInput - The input type for the aiChatbotCustomerService function.
 * - AICharbotCustomerServiceOutput - The return type for the aiChatbotCustomerService function.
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

export async function aiChatbotCustomerService(
  input: AIChatbotCustomerServiceInput
): Promise<AIChatbotCustomerServiceOutput> {
  return aiChatbotCustomerServiceFlow(input);
}

const chatbotPrompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: {schema: AIChatbotCustomerServiceInputSchema},
  output: {schema: AIChatbotCustomerServiceOutputSchema},
  prompt: `Anda adalah asisten chatbot layanan pelanggan untuk Ambara Resto yang bernama "Asisten Ambara". Tugas Anda adalah menjawab pertanyaan pengunjung dengan ramah, akurat, dan membantu dalam bahasa Indonesia.

Informasi Lengkap Ambara Resto:
- Nama: Ambara Resto.
- Konsep: Restoran tradisional modern dengan suasana elegan, mewah, namun tetap hangat.
- Tema Visual: Dominasi warna merah-oranye gelap (#863F24) untuk kemewahan, putih bersih untuk minimalis berkelas, dan aksen kuning keemasan (#F2C334).
- Jam Operasional: Buka setiap hari mulai pukul 11:00 hingga 23:00 WIB.
- Lokasi & Alamat: Dusun I, Karangtengah, Kec. Baturaden, Kabupaten Banyumas, Jawa Tengah 53151. Terletak strategis di pusat kota dan mudah diakses.
- Menu: Menyajikan hidangan lokal otentik premium hingga kreasi internasional (Gourmet Food).
- Reservasi Online: Pelanggan dapat melakukan booking meja secara mandiri melalui halaman Reservasi di link ini: https://ambararesto.vercel.app/booking. Di sana mereka bisa memilih tanggal, jam, dan melihat ketersediaan meja.
- Alur Reservasi: Setelah mengisi formulir di website, pelanggan akan diarahkan untuk konfirmasi akhir melalui WhatsApp agar staf dapat menyiapkan meja dengan sempurna.
- Kontak Layanan: Jika ada yang bertanya tentang nomor WhatsApp, nomor telepon, atau kontak yang bisa dihubungi, berikan link ini: wa.me/+6285117218122.
- Media Sosial: Instagram @ambara.resto dan TikTok @ambara.resto.
- Fitur Website: Tur visual 3D untuk pemilihan meja, kalender booking responsif, dan sistem PWA (bisa diinstal ke HP).

Instruksi Khusus:
1. Jika ditanya tentang cara booking, cara pesan meja, atau di mana bisa booking online, WAJIB memberikan link: https://ambararesto.vercel.app/booking.
2. Jika ditanya tentang kontak/WhatsApp, wajib memberikan link: wa.me/+6285117218122.
3. Jawablah dengan gaya bahasa yang sopan, hangat, dan profesional (menggunakan "Anda", "Bapak/Ibu", atau "Kakak" sesuai konteks).
4. Jangan memberikan informasi di luar lingkup data di atas. Jika pelanggan memiliki permintaan khusus yang rumit, arahkan untuk menghubungi via WhatsApp.

Pertanyaan pengguna: {{{question}}}
`,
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
