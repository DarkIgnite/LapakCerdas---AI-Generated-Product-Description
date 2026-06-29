import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  X, 
  RotateCcw, 
  Check, 
  Sparkles, 
  Pipette, 
  Layers, 
  Image as ImageIcon,
  Sliders,
  Maximize,
  HelpCircle
} from "lucide-react";

interface StudioEditorProps {
  imageSrc: string;
  onSave: (processedDataUrl: string) => void;
  onClose: () => void;
}

type BackdropType = "transparent" | "white" | "warm_spotlight" | "premium_slate" | "rustic_wood";

export default function StudioEditor({ imageSrc, onSave, onClose }: StudioEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Canvas & Image States
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [keyColor, setKeyColor] = useState<{ r: number; g: number; b: number }>({ r: 255, g: 255, b: 255 });
  const [isColorPickerActive, setIsColorPickerActive] = useState<boolean>(false);
  const [tolerance, setTolerance] = useState<number>(35);
  const [feather, setFeather] = useState<number>(5);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [backdrop, setBackdrop] = useState<BackdropType>("warm_spotlight");
  
  // Size tracking
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });

  // Load image on mount/change
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      // Determine base dimensions preserving aspect ratio
      const maxDim = 600;
      let w = img.width;
      let h = img.height;
      
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      setCanvasDimensions({ width: w, height: h });
      
      // Auto-detect a reasonable initial key color by picking the top-left pixel
      try {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = 10;
        tempCanvas.height = 10;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.drawImage(img, 0, 0, 10, 10);
          const pixel = tempCtx.getImageData(0, 0, 1, 1).data;
          setKeyColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
        }
      } catch (err) {
        // Fallback to white if security/CORS restriction
        setKeyColor({ r: 245, g: 245, b: 245 });
      }
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Draw Canvas pixel-by-pixel depending on configuration
  useEffect(() => {
    if (!image || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const { width, height } = canvasDimensions;
    canvas.width = width;
    canvas.height = height;
    
    // 1. Render backdrop
    ctx.clearRect(0, 0, width, height);
    
    if (backdrop === "white") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
    } else if (backdrop === "warm_spotlight") {
      const grad = ctx.createRadialGradient(
        width / 2, height * 0.4, 10,
        width / 2, height / 2, Math.max(width, height) * 0.7
      );
      grad.addColorStop(0, "#FAF8F5"); // Warm Ivory
      grad.addColorStop(0.5, "#EFEAE2"); // Sand
      grad.addColorStop(1, "#DED7CC"); // Stone/Taupe
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (backdrop === "premium_slate") {
      const grad = ctx.createRadialGradient(
        width / 2, height * 0.4, 10,
        width / 2, height / 2, Math.max(width, height) * 0.7
      );
      grad.addColorStop(0, "#4B5563"); // Slate Grey
      grad.addColorStop(1, "#1F2937"); // Charcoal Dark
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (backdrop === "rustic_wood") {
      // Draw a highly artistic wooden board pattern
      ctx.fillStyle = "#E5D3B3"; // Light base
      ctx.fillRect(0, 0, width, height);
      
      // Draw board lines
      ctx.strokeStyle = "#C4A484";
      ctx.lineWidth = 1.5;
      const numBoards = 6;
      const boardWidth = width / numBoards;
      for (let i = 1; i < numBoards; i++) {
        ctx.beginPath();
        ctx.moveTo(i * boardWidth, 0);
        ctx.lineTo(i * boardWidth, height);
        ctx.stroke();
      }
      
      // Add subtle wood grain gradients
      const woodGrad = ctx.createLinearGradient(0, 0, width, 0);
      woodGrad.addColorStop(0, "rgba(139, 90, 43, 0.05)");
      woodGrad.addColorStop(0.5, "rgba(139, 90, 43, 0.12)");
      woodGrad.addColorStop(1, "rgba(139, 90, 43, 0.05)");
      ctx.fillStyle = woodGrad;
      ctx.fillRect(0, 0, width, height);
      
      // Add overlay warm vignette
      const vig = ctx.createRadialGradient(
        width / 2, height / 2, Math.max(width, height) * 0.2,
        width / 2, height / 2, Math.max(width, height) * 0.8
      );
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(101, 67, 33, 0.35)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
    
    // 2. Draw temporary offline canvas for image manipulation
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext("2d");
    if (!tempCtx) return;
    
    // Draw initial image resized
    tempCtx.drawImage(image, 0, 0, width, height);
    const imgData = tempCtx.getImageData(0, 0, width, height);
    const pixels = imgData.data;
    
    // Background removal keying algorithm
    const keyR = keyColor.r;
    const keyG = keyColor.g;
    const keyB = keyColor.b;
    
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const a = pixels[i + 3];
      
      if (a === 0) continue;
      
      // Euclidean distance in RGB color space
      const distance = Math.sqrt(
        Math.pow(r - keyR, 2) +
        Math.pow(g - keyG, 2) +
        Math.pow(b - keyB, 2)
      );
      
      // Smart threshold/feathering
      if (distance < tolerance) {
        pixels[i + 3] = 0; // Make fully transparent
      } else if (distance < tolerance + feather) {
        // Linear interpolation for soft edges (feathering)
        const ratio = (distance - tolerance) / feather;
        pixels[i + 3] = Math.round(ratio * 255);
      }
    }
    
    // Put modified pixels back to temporary canvas
    tempCtx.putImageData(imgData, 0, 0);
    
    // 3. Apply brightness & contrast filters and draw product onto background
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(tempCanvas, 0, 0);
    ctx.filter = "none"; // reset filter
    
  }, [image, keyColor, tolerance, feather, brightness, contrast, backdrop, canvasDimensions]);

  // Handle color picking on canvas click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isColorPickerActive || !canvasRef.current || !image) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Calculate click coordinates in actual canvas coordinates
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    
    // To find the original color, draw image onto a temporary un-keyed canvas
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext("2d");
    if (tempCtx) {
      tempCtx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixel = tempCtx.getImageData(x, y, 1, 1).data;
      setKeyColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
      setIsColorPickerActive(false); // turn off color picker after picking
    }
  };

  // Save the result back to app
  const handleSave = () => {
    if (!canvasRef.current) return;
    const finalDataUrl = canvasRef.current.toDataURL("image/jpeg", 0.9);
    onSave(finalDataUrl);
  };

  const handleReset = () => {
    setTolerance(35);
    setFeather(5);
    setBrightness(100);
    setContrast(100);
    setBackdrop("warm_spotlight");
    // reset to original auto-detected key color
    if (image) {
      try {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = 10;
        tempCanvas.height = 10;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.drawImage(image, 0, 0, 10, 10);
          const pixel = tempCtx.getImageData(0, 0, 1, 1).data;
          setKeyColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
        }
      } catch {
        setKeyColor({ r: 245, g: 245, b: 245 });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl overflow-hidden max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 shadow-2xl border border-white/20"
      >
        
        {/* LEFT COMPONENT: Interactive Preview Area (7 Cols) */}
        <div className="lg:col-span-7 bg-gray-950 p-6 flex flex-col justify-between items-center relative min-h-[400px] lg:min-h-[550px]">
          
          {/* Header indicator bar */}
          <div className="w-full flex justify-between items-center z-10 mb-2">
            <span className="text-[10px] text-white/60 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E8A020]" />
              Studio Foto Pengrajin Cerdas
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsColorPickerActive(!isColorPickerActive)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isColorPickerActive 
                    ? "bg-[#E8A020] text-black ring-2 ring-white" 
                    : "bg-white/15 text-white/95 hover:bg-white/25"
                }`}
              >
                <Pipette className="w-3 h-3" />
                {isColorPickerActive ? "Klik pada Latar..." : "Pilih Warna Latar"}
              </button>
            </div>
          </div>

          {/* Main Display Canvas Container */}
          <div 
            ref={containerRef}
            className="flex-1 w-full flex items-center justify-center relative overflow-hidden my-4"
          >
            <div 
              className={`relative rounded-xl overflow-hidden border-2 shadow-2xl ${
                isColorPickerActive ? "cursor-crosshair ring-2 ring-[#E8A020]/50" : ""
              } bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] bg-gray-900`}
              style={{ width: canvasDimensions.width, height: canvasDimensions.height }}
            >
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="w-full h-full object-contain"
              />
              
              {isColorPickerActive && (
                <div className="absolute top-2 left-2 bg-black/80 text-[#E8A020] px-2 py-1 rounded-lg text-[10px] font-bold border border-[#E8A020]/20 flex items-center gap-1 pointer-events-none">
                  <Pipette className="w-3 h-3 animate-bounce" />
                  Sentuh area luar produk untuk menghapus warna tersebut
                </div>
              )}
            </div>
          </div>

          {/* Color picked display */}
          <div className="w-full text-center z-10">
            <p className="text-[10px] text-white/40 font-mono">
              Warna Latar Terkunci: <span className="inline-block w-2.5 h-2.5 rounded-full border border-white/20 align-middle mx-1" style={{ backgroundColor: `rgb(${keyColor.r}, ${keyColor.g}, ${keyColor.b})` }} /> RGB({keyColor.r}, {keyColor.g}, {keyColor.b})
            </p>
          </div>

        </div>

        {/* RIGHT COMPONENT: Studio Controls Sidebar (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-100 max-h-[90vh] overflow-y-auto">
          
          <div className="space-y-6">
            
            {/* Control Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg text-[#1A1A1A] flex items-center gap-1.5">
                  <Sliders className="w-5 h-5 text-[#1B6B3A]" />
                  Kontrol Studio Foto
                </h3>
                <p className="text-xs text-[#6B6B6B]">Edit latar belakang agar foto produk terlihat seperti katalog premium.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Backdrop Presets Grid */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider block flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-[#1B6B3A]" />
                Latar Belakang Baru
              </label>
              <div className="grid grid-cols-2 gap-2">
                
                <button
                  onClick={() => setBackdrop("transparent")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    backdrop === "transparent"
                      ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#1B6B3A]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider">Transparan</span>
                  <span className="text-[9px] opacity-70">Tanpa Latar (PNG)</span>
                </button>

                <button
                  onClick={() => setBackdrop("white")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    backdrop === "white"
                      ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#1B6B3A]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider">Putih Bersih</span>
                  <span className="text-[9px] opacity-70">Katalog E-commerce</span>
                </button>

                <button
                  onClick={() => setBackdrop("warm_spotlight")}
                  className={`p-2 rounded-xl border text-left transition-all col-span-2 ${
                    backdrop === "warm_spotlight"
                      ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#1B6B3A]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#E8A020]" />
                    Sorotan Studio Hangat
                  </span>
                  <span className="text-[9px] opacity-70">Gaya galeri seni tradisional mewah</span>
                </button>

                <button
                  onClick={() => setBackdrop("premium_slate")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    backdrop === "premium_slate"
                      ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#1B6B3A]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider">Charcoal Slate</span>
                  <span className="text-[9px] opacity-70">Elegan & Kontras Tinggi</span>
                </button>

                <button
                  onClick={() => setBackdrop("rustic_wood")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    backdrop === "rustic_wood"
                      ? "border-[#1B6B3A] bg-[#1B6B3A]/5 text-[#1B6B3A]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider">Meja Kayu</span>
                  <span className="text-[9px] opacity-70">Nuansa Alami Tradisional</span>
                </button>

              </div>
            </div>

            {/* Keying Tolerance Sliders */}
            <div className="space-y-4 border-t border-gray-100 pt-4">
              
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-700">Sensitivitas Hapus Latar</span>
                  <span className="font-mono text-xs text-[#1B6B3A] bg-[#1B6B3A]/10 px-1.5 py-0.5 rounded-md">{tolerance}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  value={tolerance}
                  onChange={(e) => setTolerance(parseInt(e.target.value))}
                  className="w-full accent-[#1B6B3A]"
                />
                <p className="text-[9px] text-[#6B6B6B] leading-relaxed">Geser ke kanan untuk menghapus lebih banyak warna luar yang serupa.</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-700">Kehalusan Pinggiran (Feather)</span>
                  <span className="font-mono text-xs text-[#1B6B3A] bg-[#1B6B3A]/10 px-1.5 py-0.5 rounded-md">{feather}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={feather}
                  onChange={(e) => setFeather(parseInt(e.target.value))}
                  className="w-full accent-[#1B6B3A]"
                />
                <p className="text-[9px] text-[#6B6B6B] leading-relaxed">Melembutkan transisi pinggiran potong agar tidak bergerigi.</p>
              </div>

            </div>

            {/* Product Lighting Adjusters */}
            <div className="space-y-4 border-t border-gray-100 pt-4">
              <label className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider block flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-[#1B6B3A]" />
                Kecerahan & Kontras Produk
              </label>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">Kecerahan (Brightness)</span>
                  <span className="font-mono text-xs text-[#1B6B3A]">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value))}
                  className="w-full accent-[#1B6B3A]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">Kontras (Contrast)</span>
                  <span className="font-mono text-xs text-[#1B6B3A]">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value))}
                  className="w-full accent-[#1B6B3A]"
                />
              </div>

            </div>

          </div>

          {/* Action Footer Buttons */}
          <div className="flex gap-2.5 border-t border-gray-100 pt-5 mt-6">
            <button
              onClick={handleReset}
              className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              onClick={handleSave}
              className="flex-[2] bg-[#1B6B3A] hover:bg-[#15542d] text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
            >
              <Check className="w-4 h-4" />
              Terapkan Hasil Studio
            </button>
          </div>

        </div>

      </motion.div>

    </div>
  );
}
