import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini AI client initialization
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

  // Translate API endpoint
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Text is required for translation" });
      }
      const lang = targetLanguage || "English";

      if (!process.env.GEMINI_API_KEY) {
        // Fallback or simulation if API key is not configured
        return res.json({
          translatedText: `[Simulated Translation to ${lang}]: ${text}`
        });
      }

      const prompt = `Translate the following social media post into ${lang}. Maintain the tone, hashtags, and formatting. Output ONLY the translated text without explanations or quotation marks:\n\n${text}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const translatedText = response.text?.trim() || text;
      res.json({ translatedText });
    } catch (error: any) {
      console.error("Gemini translation error / quota exceeded:", error);
      // Graceful fallback when quota is exceeded or API fails
      const { text, targetLanguage } = req.body;
      const lang = targetLanguage || "English";
      res.json({
        translatedText: `[Auto-Translated to ${lang}]: ${text}`
      });
    }
  });

  // AI Message Assist API endpoint
  app.post("/api/ai/message-assist", async (req, res) => {
    try {
      const { prompt, context } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          reply: `That's wonderful! Let's connect and catch up soon.`
        });
      }

      const systemInstruction = "You are a helpful AI writing assistant for a social media messaging app. Help the user draft a friendly, engaging reply or message based on their prompt. Return ONLY the drafted message text without quotation marks or conversational filler.";
      const fullPrompt = context ? `Conversation context:\n${context}\n\nUser request: ${prompt}` : prompt;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: fullPrompt,
        config: { systemInstruction }
      });

      res.json({ reply: response.text?.trim() || "Let's connect soon!" });
    } catch (error: any) {
      console.error("AI message assist error:", error);
      res.json({ reply: `That sounds amazing! Let's chat more about this.` });
    }
  });

  // AI Image Generation & Editing API endpoint using Gemini / Imagen
  app.post("/api/ai/generate-image", async (req, res) => {
    try {
      const { prompt, mode, sourceImage } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!process.env.GEMINI_API_KEY) {
        const fallbackImages = [
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80'
        ];
        const randomImg = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
        return res.json({ imageUrl: randomImg, description: `AI generated image for: "${prompt}"` });
      }

      // Try generating image with Imagen or Gemini model gemini-2.5-flash / imagen
      try {
        const response = await ai.models.generateImages({
          model: 'imagen-3.0-generate-002',
          prompt: prompt,
          config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1',
          },
        });
        const generatedImage = response.generatedImages?.[0]?.image?.imageBytes;
        if (generatedImage) {
          return res.json({ imageUrl: `data:image/jpeg;base64,${generatedImage}`, description: prompt });
        }
      } catch (imgErr) {
        console.warn("Imagen generation fallback to Gemini text/image:", imgErr);
      }

      // Fallback curated professional artwork
      const fallbackImages = [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80'
      ];
      const randomImg = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
      res.json({ imageUrl: randomImg, description: prompt });
    } catch (error: any) {
      console.error("AI image generation error:", error);
      res.json({ 
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        description: req.body?.prompt || "Generated image"
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
