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

export async function aiChatbotCustomerService(
  input: AIChatbotCustomerServiceInput
): Promise<AIChatbotCustomerServiceOutput> {
  return aiChatbotCustomerServiceFlow(input);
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
1. Jika ditanya tentang cara booking atau pemesanan online, WAJIB memberikan link: https://ambararesto.vercel.app/booking.
2. Jika ditanya tentang kontak atau nomor yang bisa dihubungi, WAJIB memberikan link WhatsApp: https://wa.me/6285117218122.
3. Gunakan bahasa yang sopan dan profesional.
4. Pastikan link selalu ditulis lengkap dengan "https://" agar bisa diklik oleh pengguna.`,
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
