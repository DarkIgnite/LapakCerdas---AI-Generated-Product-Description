import React, { useRef, useState, useEffect } from "react";
import { 
  Download, 
  Image as ImageIcon, 
  Sparkles, 
  RefreshCw, 
  Check, 
  Grid,
  Heart,
  Tag,
  Share2
} from "lucide-react";

interface PromoPosterGeneratorProps {
  imageSrc: string;
  productType: string;
  priceRange: string;
  material: string;
  isDarkMode?: boolean;
}

type PosterTheme = "luxury_gold" | "eco_green" | "festive_red" | "modern_cream";

export default function PromoPosterGenerator({ 
  imageSrc, 
  productType, 
  priceRange,
  material,
  isDarkMode = false
}: PromoPosterGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<PosterTheme>("luxury_gold");
  const [shopTitle, setShopTitle] = useState("KARYA ARTISAN NUSANTARA");
  const [title, setTitle] = useState(productType || "Karya Seni Pengrajin Lokal");
  const [price, setPrice] = useState(priceRange || "Rp 250.000 - Rp 450.000");
  const [badge, setBadge] = useState("100% Karya Artisan Lokal");
  const [materialText, setMaterialText] = useState(material || "Serat Alami Premium");
  const [handle, setHandle] = useState("@GaleriLokalCerdas");
  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [renderTrigger, setRenderTrigger] = useState(0);

  // Synchronize when parent props change
  useEffect(() => {
    if (productType) setTitle(productType);
    if (priceRange) setPrice(priceRange);
    if (material) setMaterialText(material);
  }, [productType, priceRange, material]);

  // Redraw poster on any parameter change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsLoadingImage(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setIsLoadingImage(false);
      drawPoster(ctx, img, canvas.width, canvas.height);
    };
    img.onerror = () => {
      setIsLoadingImage(false);
      // Fallback: draw poster without product image or with placeholder
      drawPoster(ctx, null, canvas.width, canvas.height);
    };
    img.src = imageSrc;
  }, [theme, shopTitle, title, price, badge, materialText, handle, imageSrc, renderTrigger]);

  const wrapText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    const words = text.split(" ");
    let line = "";
    const lines = [];

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + " ";
      } else {
        line = testLine;
      }
    }
    lines.push(line);

    // Draw lines centered
    let currentY = y - ((lines.length - 1) * lineHeight) / 2;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].trim(), x, currentY);
      currentY += lineHeight;
    }
  };

  const drawPoster = (
    ctx: CanvasRenderingContext2D, 
    img: HTMLImageElement | null, 
    width: number, 
    height: number
  ) => {
    // 1. Clear background
    ctx.clearRect(0, 0, width, height);

    // 2. Set theme backgrounds and styling
    let primaryColor = "#1A1A1A";
    let secondaryColor = "#E8A020";
    let bgColor = "#F9F6F0";
    let textColor = "#1A1A1A";
    let subtitleColor = "#666666";

    if (theme === "luxury_gold") {
      primaryColor = "#0D1B2A"; // Dark navy
      secondaryColor = "#D4AF37"; // Rich Gold
      bgColor = "#0A0F1D"; // Dark slate
      textColor = "#FFFFFF";
      subtitleColor = "#A0AEC0";
    } else if (theme === "eco_green") {
      primaryColor = "#1B6B3A"; // Forest Green
      secondaryColor = "#E8A020"; // Gold-orange
      bgColor = "#FAFDF6"; // Light organic olive tint
      textColor = "#12301B";
      subtitleColor = "#5C7A63";
    } else if (theme === "festive_red") {
      primaryColor = "#9B2C2C"; // Festive deep red
      secondaryColor = "#E8A020"; // Warm yellow
      bgColor = "#FFF5F5"; // Soft peach
      textColor = "#2D3748";
      subtitleColor = "#718096";
    } else if (theme === "modern_cream") {
      primaryColor = "#2C3E50"; // Clean slate
      secondaryColor = "#E74C3C"; // Soft red accent
      bgColor = "#FAF8F5"; // Warm paper white
      textColor = "#2C3E50";
      subtitleColor = "#7F8C8D";
    }

    // Draw background color or gradient
    if (theme === "luxury_gold") {
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, width * 0.8);
      gradient.addColorStop(0, "#132237");
      gradient.addColorStop(1, "#080E18");
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = bgColor;
    }
    ctx.fillRect(0, 0, width, height);

    // Draw decorative border frame
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 12;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Draw thin elegant inner border
    ctx.strokeStyle = theme === "luxury_gold" ? "rgba(212,175,55,0.3)" : "rgba(0,0,0,0.06)";
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, width - 64, height - 64);

    // 3. Draw Header Brand text (Uppercase, centered)
    ctx.fillStyle = secondaryColor;
    ctx.font = "bold 20px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.letterSpacing = "4px";
    ctx.fillText((shopTitle || "KARYA ARTISAN NUSANTARA").toUpperCase(), width / 2, 80);

    // Divider line below header
    ctx.fillStyle = theme === "luxury_gold" ? "rgba(212,175,55,0.4)" : "rgba(0,0,0,0.1)";
    ctx.fillRect(width / 2 - 120, 105, 240, 2);

    // 4. Draw Product Image (Scaled down to fit beautiful text layout below)
    const imgX = 140;
    const imgY = 135;
    const imgW = width - 280; // 520
    const imgH = 360; // Shorter height to provide spacious room for text info

    // Outer Image Shadow / Box Effect
    ctx.fillStyle = theme === "luxury_gold" ? "#1B2A3F" : "#FFFFFF";
    ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    
    // Draw rounded background panel for image
    const radius = 20;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, radius);
    ctx.fill();
    ctx.shadowColor = "transparent"; // Reset shadow

    // Render original or preset product image inside the panel
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(imgX + 6, imgY + 6, imgW - 12, imgH - 12, radius - 4);
      ctx.clip();
      
      // Cover logic to fit image perfectly in frame
      const iw = img.width;
      const ih = img.height;
      const rWidth = imgW - 12;
      const rHeight = imgH - 12;
      const scale = Math.max(rWidth / iw, rHeight / ih);
      const nw = iw * scale;
      const nh = ih * scale;
      const nx = imgX + 6 + (rWidth - nw) / 2;
      const ny = imgY + 6 + (rHeight - nh) / 2;
      
      ctx.drawImage(img, nx, ny, nw, nh);
      ctx.restore();
    } else {
      // Placeholder image box if missing
      ctx.fillStyle = theme === "luxury_gold" ? "#0F1A2C" : "#FAFAF9";
      ctx.beginPath();
      ctx.roundRect(imgX + 6, imgY + 6, imgW - 12, imgH - 12, radius - 4);
      ctx.fill();
      
      ctx.fillStyle = subtitleColor;
      ctx.font = "16px 'Inter', sans-serif";
      ctx.fillText("[Gambar Produk]", width / 2, imgY + imgH / 2);
    }

    // 5. Draw decorative badge overlaying the bottom edge of image
    if (badge) {
      ctx.save();
      ctx.fillStyle = secondaryColor;
      ctx.font = "bold 12px 'Inter', sans-serif";
      ctx.textAlign = "center";
      
      const badgeText = badge.toUpperCase();
      const badgeWidth = ctx.measureText(badgeText).width + 24;
      const badgeX = width / 2;
      const badgeY = imgY + imgH - 10;

      ctx.shadowColor = "rgba(0,0,0,0.1)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;

      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(badgeX - badgeWidth / 2, badgeY - 16, badgeWidth, 32, 16);
      ctx.fill();

      // Border on badge
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(badgeX - badgeWidth / 2, badgeY - 16, badgeWidth, 32, 16);
      ctx.stroke();

      ctx.fillStyle = theme === "luxury_gold" ? "#D4AF37" : secondaryColor;
      ctx.fillText(badgeText, badgeX, badgeY + 4);
      ctx.restore();
    }

    // 6. Draw Product Title (Centered & beautifully wrapped with wrapText to avoid overflow)
    ctx.fillStyle = textColor;
    ctx.font = "bold 28px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const titleY = 540;
    const maxTitleW = width - 160;
    wrapText(ctx, title.trim(), width / 2, titleY, maxTitleW, 36);

    // Draw Material text directly below title
    ctx.fillStyle = subtitleColor;
    ctx.font = "italic 15px 'Inter', sans-serif";
    ctx.fillText(`Bahan: ${materialText || "Serat Alami Premium"}`, width / 2, 605);

    // 7. Draw Price Panel Banner
    const priceBoxW = width - 240;
    const priceBoxH = 75;
    const priceBoxX = 120;
    const priceBoxY = 640;

    // Draw Price Banner Panel
    if (theme === "luxury_gold") {
      ctx.fillStyle = "rgba(212,175,55,0.08)";
      ctx.strokeStyle = "rgba(212,175,55,0.4)";
    } else if (theme === "eco_green") {
      ctx.fillStyle = "rgba(27,107,58,0.05)";
      ctx.strokeStyle = "rgba(27,107,58,0.2)";
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.02)";
      ctx.strokeStyle = "rgba(0,0,0,0.08)";
    }
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(priceBoxX, priceBoxY, priceBoxW, priceBoxH, 14);
    ctx.fill();
    ctx.stroke();

    // Price subtitle
    ctx.fillStyle = subtitleColor;
    ctx.font = "bold 10px 'Inter', sans-serif";
    ctx.fillText("REKOMENDASI NILAI JUAL LAYAK", width / 2, priceBoxY + 22);

    // Price actual value
    ctx.fillStyle = theme === "luxury_gold" ? "#E8A020" : primaryColor;
    ctx.font = "bold 24px 'Inter', sans-serif";
    ctx.fillText(price, width / 2, priceBoxY + 50);

    // 8. Footer Info / Handle
    ctx.fillStyle = subtitleColor;
    ctx.font = "12px 'Inter', sans-serif";
    ctx.fillText(`Dukung Pengrajin Lokal • Hubungi Kami: ${handle}`, width / 2, height - 52);
  };

  const downloadPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement("a");
    link.download = `Promo_${title.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className={`rounded-3xl border p-6 shadow-sm space-y-6 ${
      isDarkMode ? "bg-[#161A23] border-gray-800/80" : "bg-white border-gray-100"
    }`}>
      <div className={`flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b pb-4 ${
        isDarkMode ? "border-gray-800/60" : "border-gray-100"
      }`}>
        <div>
          <span className="flex items-center gap-1 text-[10px] font-bold text-[#E8A020] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            AI Media Flyer Kit
          </span>
          <h3 className={`text-base font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
            Generator Poster Promosi UMKM
          </h3>
          <p className={`text-xs mt-0.5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            Buat materi promosi siap pakai untuk WhatsApp, Instagram, dan Toko Online dalam hitungan detik.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRenderTrigger(prev => prev + 1)}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDarkMode ? "text-gray-400 hover:text-[#1B6B3A] hover:bg-gray-800/50" : "text-gray-500 hover:text-[#1B6B3A] hover:bg-gray-100"
            }`}
            title="Muat Ulang Gambar"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-extrabold text-[#1B6B3A] bg-[#1B6B3A]/10 px-2 py-1 rounded-md uppercase">
            100% Otomatis
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Poster Canvas Preview */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-3">
          <div className={`relative w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border shadow-lg ${
            isDarkMode ? "border-gray-800 bg-[#0A0F1D]/40" : "border-gray-100 bg-[#FAF8F5]"
          }`}>
            <canvas 
              ref={canvasRef} 
              width={800} 
              height={800}
              className="w-full h-full object-contain block"
            />
            {isLoadingImage && (
              <div className={`absolute inset-0 flex flex-col items-center justify-center text-center gap-3 ${
                isDarkMode ? "bg-black/85" : "bg-white/80"
              }`}>
                <RefreshCw className="w-6 h-6 text-[#1B6B3A] animate-spin" />
                <span className={`text-xs font-bold ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Mempersiapkan Kanvas Desain...</span>
              </div>
            )}
          </div>
          
          <span className={`text-[10px] text-center flex items-center gap-1 ${
            isDarkMode ? "text-gray-500" : "text-gray-400"
          }`}>
            <Grid className="w-3.5 h-3.5" />
            Poster dirancang otomatis dengan ukuran standar instagram (1:1 Square)
          </span>
        </div>

        {/* Right Column: Customization Controls */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Select Theme Panel */}
          <div className="space-y-2">
            <label className={`text-[10px] font-extrabold uppercase tracking-wider block ${
              isDarkMode ? "text-gray-500" : "text-gray-400"
            }`}>
              Pilih Tema Desain
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme("luxury_gold")}
                className={`p-2.5 rounded-xl text-left border text-xs font-bold transition-all flex flex-col gap-1 cursor-pointer ${
                  theme === "luxury_gold"
                    ? "border-[#D4AF37] bg-[#0A0F1D] text-white shadow-sm"
                    : isDarkMode
                      ? "border-gray-800 hover:bg-gray-800/40 text-gray-300 bg-gray-900/40"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700 bg-white"
                }`}
              >
                <div className="flex gap-1">
                  <span className="w-3 h-3 rounded-full bg-[#D4AF37]" />
                  <span className="w-3 h-3 rounded-full bg-[#0D1B2A]" />
                </div>
                <span>Mewah & Eksklusif</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme("eco_green")}
                className={`p-2.5 rounded-xl text-left border text-xs font-bold transition-all flex flex-col gap-1 cursor-pointer ${
                  theme === "eco_green"
                    ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#12301B] shadow-sm"
                    : isDarkMode
                      ? "border-gray-800 hover:bg-gray-800/40 text-gray-300 bg-gray-900/40"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700 bg-white"
                }`}
              >
                <div className="flex gap-1">
                  <span className="w-3 h-3 rounded-full bg-[#1B6B3A]" />
                  <span className="w-3 h-3 rounded-full bg-[#FAFDF6]" />
                </div>
                <span>Eco & Serat Alam</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme("festive_red")}
                className={`p-2.5 rounded-xl text-left border text-xs font-bold transition-all flex flex-col gap-1 cursor-pointer ${
                  theme === "festive_red"
                    ? "border-[#9B2C2C] bg-[#FFF5F5] text-[#9B2C2C] shadow-sm"
                    : isDarkMode
                      ? "border-gray-800 hover:bg-gray-800/40 text-gray-300 bg-gray-900/40"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700 bg-white"
                }`}
              >
                <div className="flex gap-1">
                  <span className="w-3 h-3 rounded-full bg-[#9B2C2C]" />
                  <span className="w-3 h-3 rounded-full bg-[#E8A020]" />
                </div>
                <span>Promo Meriah</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme("modern_cream")}
                className={`p-2.5 rounded-xl text-left border text-xs font-bold transition-all flex flex-col gap-1 cursor-pointer ${
                  theme === "modern_cream"
                    ? "border-gray-400 bg-gray-50 text-gray-800 shadow-sm"
                    : isDarkMode
                      ? "border-gray-800 hover:bg-gray-800/40 text-gray-300 bg-gray-900/40"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700 bg-white"
                }`}
              >
                <div className="flex gap-1">
                  <span className="w-3 h-3 rounded-full bg-[#2C3E50]" />
                  <span className="w-3 h-3 rounded-full bg-[#FAF8F5]" />
                </div>
                <span>Minimalis Modern</span>
              </button>
            </div>
          </div>

          {/* Edit Inputs */}
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Judul Toko / Atas Poster
              </label>
              <input
                type="text"
                value={shopTitle}
                onChange={(e) => setShopTitle(e.target.value)}
                maxLength={45}
                className={`w-full text-xs font-medium border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: KARYA ARTISAN NUSANTARA"
              />
            </div>

            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Nama Produk Di Poster
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={50}
                className={`w-full text-xs font-medium border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: Tas Selempang Rotan Bulat"
              />
            </div>

            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Bahan / Material Produk
              </label>
              <input
                type="text"
                value={materialText}
                onChange={(e) => setMaterialText(e.target.value)}
                maxLength={35}
                className={`w-full text-xs font-medium border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: Serat Rotan Alami Premium"
              />
            </div>

            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Teks Harga Terpajang
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                maxLength={30}
                className={`w-full text-xs font-semibold border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors font-mono ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: Rp 250.000 - Rp 450.000"
              />
            </div>

            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Label Badge (Eksklusivitas)
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                maxLength={32}
                className={`w-full text-xs font-medium border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: 100% Karya Artisan Lokal"
              />
            </div>

            <div className="space-y-1">
              <label className={`text-[10px] font-bold uppercase tracking-wider block ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}>
                Kontak Penjualan / Toko Anda
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                maxLength={30}
                className={`w-full text-xs font-medium border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#1B6B3A] transition-colors ${
                  isDarkMode 
                    ? "border-gray-800 bg-gray-900/30 text-white focus:bg-gray-900/50" 
                    : "border-gray-200 bg-gray-50/50 text-gray-800 focus:bg-white"
                }`}
                placeholder="cth: @GaleriRotanCirebon"
              />
            </div>
          </div>

          {/* Action Download Button */}
          <button
            type="button"
            onClick={downloadPoster}
            className="w-full bg-[#1B6B3A] hover:bg-[#15542d] text-white py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <Download className="w-4 h-4 text-white" />
            Unduh Poster Promosi (PNG)
          </button>
          
        </div>
      </div>
    </div>
  );
}
