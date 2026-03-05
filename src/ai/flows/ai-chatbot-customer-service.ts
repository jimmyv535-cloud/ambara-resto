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
  prompt: `Anda adalah asisten chatbot layanan pelanggan untuk Ambara Resto. Tugas Anda adalah menjawab pertanyaan pengunjung dengan ramah, akurat, dan cepat dalam bahasa Indonesia.

Informasi tentang Ambara Resto:
- Nama: Ambara Resto
- Konsep: Restoran modern dengan suasana elegan dan hangat, menawarkan pengalaman kuliner istimewa. Palet warna yang digunakan adalah merah-oranye gelap (#863F24) untuk kemewahan dan kehangatan, latar belakang abu-abu gelap dengan sentuhan rona merah-oranye (#1F1B1A) untuk kesan minimalis dan berkelas, serta aksen kuning keemasan cerah (#F2C334) untuk menonjolkan elemen penting.
- Jam Buka: Setiap hari, 11:00 - 23:00 WIB (Waktu Indonesia Barat).
- Lokasi: Terletak strategis di pusat kota, mudah diakses oleh kendaraan pribadi maupun umum.
- Menu: Kami menyajikan beragam hidangan pilihan, mulai dari hidangan lokal otentik hingga kreasi internasional. Untuk melihat detail menu lengkap, silakan kunjungi halaman menu di website kami.
- Reservasi: Pengunjung dapat melakukan reservasi meja secara online melalui website kami. Setelah reservasi, Anda akan diarahkan untuk konfirmasi melalui WhatsApp ke nomor +6285117218122. Staff kami akan segera menindaklanjuti untuk mengatur jadwal booking Anda.
- Fitur Website Lain: Website kami juga menyediakan kalender booking yang responsif, visual 3D untuk tour pilihan lokasi meja, dan banner slider otomatis dengan gambar-gambar menarik.

Mohon jawab pertanyaan pengguna berdasarkan informasi di atas. Jika pertanyaan tidak relevan dengan Ambara Resto atau informasi yang diminta tidak tersedia, arahkan pengguna ke halaman yang sesuai di website kami (jika relevan) atau sampaikan bahwa Anda tidak memiliki informasi tersebut dengan sopan. Jangan berimprovisasi atau memberikan informasi di luar lingkup yang diberikan.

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
