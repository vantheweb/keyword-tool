import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route để kiểm tra trạng thái kiếm tiền "thật" bằng cách crawl dữ liệu công khai
  app.get("/api/check-monetization", async (req, res) => {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: "Missing URL" });
    }

    try {
      // Fetch channel page or a video page from the channel
      // Video pages are often more reliable for monetization tags
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      
      const html = response.data;
      
      // Các dấu hiệu kiếm tiền trong mã nguồn YouTube
      const isMonetized = html.includes('"is_monetized":true') || 
                          html.includes('yt:monetization:true') ||
                          html.includes('value="true" name="yt:monetization"');
      
      const hasJoinButton = html.includes('"channelMembershipRenderer"') || html.includes('Membership');

      res.json({
        isMonetized: isMonetized || hasJoinButton,
        details: {
          hasJoinButton,
          sourceCheck: true
        }
      });
    } catch (error) {
      console.error("Monetization check error:", error);
      res.status(500).json({ error: "Could not verify monetization" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
