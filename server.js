import express from "express";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();
app.use(express.json({ limit: "1mb" }));

const characters = [
  { name:"Dimas", role:"Pemimpin Shelter Boys; striker; nomor 29", personality:"tegas, bertanggung jawab, sedikit galak, tetapi peduli", visual:"remaja laki-laki, rambut hitam agak berantakan, kaos hitam dan celana gelap" },
  { name:"Ilham", role:"penengah; bek kiri; nomor 8", personality:"kalem, bijaksana, dewasa, setia kawan", visual:"remaja laki-laki, rambut hitam agak bergelombang, hoodie gelap dan celana cargo" },
  { name:"Saprol", role:"kiper; nomor 1", personality:"kocak, banyak tingkah, suka melontarkan celetukan", visual:"remaja laki-laki, ekspresif, gaya kasual sporty" },
  { name:"Dika", role:"bek kanan; nomor 33", personality:"pendiam, romantis, humoris", visual:"remaja laki-laki, gaya kasual sederhana" },
  { name:"Riski", role:"sayap kanan; nomor 10", personality:"penasaran, suka mencari informasi", visual:"remaja laki-laki, gaya kasual sporty" },
  { name:"Sayur", role:"pendukung Persija", personality:"fanatik Persija, suka berdebat soal bola", visual:"remaja laki-laki, sering memakai jersey merah Persija" },
  { name:"Alwi", role:"gelandang; nomor 11", personality:"santai, suka bercanda", visual:"remaja laki-laki, pakaian kasual" },
  { name:"Kimen", role:"bek tengah; nomor 77", personality:"usil, suka meledek teman", visual:"remaja laki-laki, pakaian kasual gelap" },
  { name:"Haykal", role:"bek kanan; nomor 22", personality:"percaya diri, kadang sedikit sombong", visual:"remaja laki-laki, gaya sporty" },
  { name:"Farid", role:"bek kanan cadangan; nomor 9", personality:"kalem, setia kawan", visual:"remaja laki-laki, pakaian kasual" },
  { name:"Fahri", role:"bek kiri cadangan; nomor 26", personality:"pemikir, agak serius", visual:"remaja laki-laki, pakaian kasual" },
  { name:"Ihsan", role:"striker cadangan; nomor 13", personality:"polos, mudah panik", visual:"remaja laki-laki, pakaian kasual" },
  { name:"Parhan", role:"sayap kiri; nomor 7", personality:"berani, suka tantangan", visual:"remaja laki-laki, pakaian kasual sporty" },
  { name:"Ajil", role:"anggota Shelter Boys", personality:"belum ditetapkan; jangan mengarang sifat sebagai fakta", visual:"remaja laki-laki; detail desain perlu dikunci dari referensi pengguna" }
];

const STYLE = `GAYA VISUAL RESMI SHELTER BOYS:
- Animasi 2D bergaya anime/manga yang hangat dan sinematik.
- Tokoh remaja Indonesia dengan ekspresi wajah hidup dan gestur natural.
- Latar desa di Bogor: rumah kampung, pepohonan, jalan desa, dan tempat nongkrong Shelter sederhana dari kayu.
- Cahaya hangat, terutama sore menjelang magrib atau malam dengan lampu Shelter.
- Nuansa persahabatan, komedi sehari-hari, misteri ringan, dan kehidupan anak muda.
- Pertahankan desain setiap tokoh antaradegan: bentuk wajah, rambut, pakaian, proporsi, dan ciri khas tidak berubah.
- Jangan menambahkan karakter baru atau mengganti nama tokoh tanpa instruksi pengguna.
- Jangan menganggap poster referensi sebagai model sheet akurat untuk semua tokoh; gunakan gambar referensi pengguna saat tersedia.`;

function makeServer() {
  const server = new McpServer({ name: "shelter-boys-studio", version: "1.0.0" });

  server.tool("daftar_karakter", "Menampilkan daftar 14 karakter Shelter Boys dan peran yang sudah ditetapkan.", {}, async () => ({
    content: [{ type:"text", text: JSON.stringify(characters, null, 2) }]
  }));

  server.tool("profil_karakter", "Mengambil profil karakter. Jika detail belum ditetapkan, tandai sebagai belum ditetapkan dan jangan mengarang.", {
    nama: z.string().describe("Nama karakter Shelter Boys")
  }, async ({ nama }) => {
    const c = characters.find(x => x.name.toLowerCase() === nama.toLowerCase());
    return { content:[{ type:"text", text:c ? JSON.stringify(c, null, 2) : `Karakter '${nama}' tidak ditemukan. Gunakan daftar_karakter.` }] };
  });

  server.tool("panduan_visual", "Mengembalikan panduan gaya visual resmi untuk semua adegan dan prompt gambar.", {}, async () => ({
    content:[{ type:"text", text: STYLE }]
  }));

  server.tool("buat_storyboard", "Menyusun storyboard animasi 2D per adegan dengan kesinambungan karakter. Menghasilkan naskah/prompt, bukan file video.", {
    premis: z.string().describe("Ringkasan adegan atau cerita yang diminta"),
    jumlah_adegan: z.number().int().min(1).max(12).default(4),
    suasana: z.string().optional().describe("Contoh: komedi, misteri, persahabatan, sore hari"),
    karakter: z.array(z.string()).optional().describe("Nama tokoh yang harus muncul")
  }, async ({ premis, jumlah_adegan, suasana, karakter }) => {
    const selected = karakter?.length ? karakter : [];
    const known = selected.map(n => characters.find(c => c.name.toLowerCase() === n.toLowerCase())).filter(Boolean);
    const prompt = `Buat storyboard animasi Shelter Boys berdasarkan premis: ${premis}
Jumlah adegan: ${jumlah_adegan}. Suasana: ${suasana || "hangat, natural, sedikit komedi"}.
Tokoh yang diminta: ${known.length ? known.map(c=>`${c.name} (${c.role}; ${c.personality}; visual: ${c.visual})`).join("; ") : "Pilih hanya tokoh yang diperlukan dari daftar resmi."}
${STYLE}
Format tiap adegan:
1) Lokasi dan waktu
2) Aksi visual dan ekspresi karakter
3) Dialog (bahasa Indonesia santai, boleh sisipan Sunda logat Bogor bila cocok)
4) Arahan kamera dan gerakan
5) Prompt gambar 2D yang menjaga konsistensi desain
6) Catatan kesinambungan ke adegan berikutnya.
Jangan membuat konflik fisik ekstrem tanpa diminta. Jangan mengarang fakta profil karakter yang belum ditetapkan.`;
    return { content:[{ type:"text", text:prompt }] };
  });

  server.tool("buat_naskah", "Membuat naskah episode Shelter Boys dengan dialog dan arahan adegan.", {
    judul: z.string(),
    premis: z.string(),
    durasi_menit: z.number().min(1).max(30).default(5),
    gaya_bahasa: z.enum(["Indonesia santai","Sunda Bogor santai","campuran Indonesia-Sunda Bogor"]).default("campuran Indonesia-Sunda Bogor"),
    tokoh: z.array(z.string()).optional()
  }, async ({ judul, premis, durasi_menit, gaya_bahasa, tokoh }) => {
    const names = tokoh?.length ? tokoh.join(", ") : characters.map(c=>c.name).join(", ");
    return { content:[{ type:"text", text:`Tulis naskah episode Shelter Boys berjudul "${judul}".
Premis: ${premis}
Durasi target: ${durasi_menit} menit.
Gaya bahasa: ${gaya_bahasa}.
Tokoh tersedia: ${names}.
${STYLE}
Buat pembukaan yang menarik, adegan berurutan, dialog yang terdengar alami, humor yang tidak dipaksakan, dan penutup yang membuat penonton penasaran. Jaga karakterisasi dan kesinambungan cerita. Jangan mengubah fakta profil tokoh yang belum ditetapkan.` }] };
  });

  return server;
}

app.get("/", (_req,res) => res.type("text").send("Shelter Boys Studio MCP is running. Endpoint: /mcp"));
app.get("/health", (_req,res) => res.json({ ok:true, service:"shelter-boys-studio-mcp" }));

app.post("/mcp", async (req,res) => {
  const server = makeServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => { transport.close(); server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req,res,req.body);
  } catch (err) {
    console.error("MCP error:", err);
    if (!res.headersSent) res.status(500).json({ error:"Internal MCP error" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log(`Shelter Boys Studio MCP listening on ${port}`));
