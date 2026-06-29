/**
 * Programmatic visual assets for LapakCerdas presets.
 * Generates beautiful, authentic-looking Indonesian craft patterns using HTML5 Canvas.
 * This guarantees offline safety, CORS-free operation, and instant loading.
 */

// Draw Batik Mega Mendung (Traditional Cloud Pattern)
export function drawBatikMegaMendung(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Deep Royal Blue background
  ctx.fillStyle = "#0B2545";
  ctx.fillRect(0, 0, width, height);

  // Concentric clouds colors (from dark blue, medium blue, light blue, to white)
  const cloudColors = ["#134074", "#1F618D", "#5DADE2", "#AED6F1", "#EEF4F8"];

  // Helper to draw a single mega mendung cloud element
  const drawCloudElement = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Draw concentric cloud layers
    cloudColors.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      
      const offset = idx * 6;
      
      // Draw organic cloud curves
      ctx.arc(0, 0, 50 - offset, Math.PI, 0, false);
      ctx.arc(40 - offset, 10, 30 - offset, Math.PI * 1.5, Math.PI * 0.2, false);
      ctx.arc(-40 + offset, 10, 30 - offset, Math.PI * 0.8, Math.PI * 1.5, false);
      
      // Pointy cloud tail (characteristic of mega mendung)
      ctx.bezierCurveTo(
        60 - offset, 20,
        90 - offset, 0,
        120 - offset, -10
      );
      ctx.bezierCurveTo(
        90 - offset, -30,
        50 - offset, -20,
        0, -50 + offset
      );

      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  };

  // Draw multiple clouds in a staggered, wind-blown arrangement
  drawCloudElement(120, 100, 1.2);
  drawCloudElement(380, 140, 1.0);
  drawCloudElement(180, 260, 0.9);
  drawCloudElement(420, 320, 1.3);
  drawCloudElement(100, 380, 1.1);

  // Add decorative filler dots/sparks (isen-isen)
  ctx.fillStyle = "#E8A020"; // Kuning kunyit sparks
  for (let i = 0; i < 40; i++) {
    const x = (i * 17) % width;
    const y = (i * 23) % height;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Draw Tas Rotan Bali (Balinese Woven Rattan Webbing)
export function drawTasRotan(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Warm golden cream base
  ctx.fillStyle = "#F5D6A0";
  ctx.fillRect(0, 0, width, height);

  // Subtle circular/radial rattan pattern overlay to represent a round Balinese bag
  const cx = width / 2;
  const cy = height / 2;
  
  // Radial wood shading
  const grad = ctx.createRadialGradient(cx, cy, 50, cx, cy, width * 0.6);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.2)");
  grad.addColorStop(0.5, "rgba(184, 115, 51, 0.1)"); // Copper tint
  grad.addColorStop(1, "rgba(92, 51, 23, 0.4)"); // Dark amber brown
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Draw rattan weave mesh
  ctx.strokeStyle = "#8A5A2B"; // Rattan brown
  ctx.lineWidth = 1.5;

  const spacing = 18;

  // Diagonal strips (bottom-left to top-right)
  for (let offset = -height; offset < width; offset += spacing) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset + height, height);
    ctx.stroke();
  }

  // Diagonal strips (top-left to bottom-right)
  for (let offset = 0; offset < width + height; offset += spacing) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset - height, height);
    ctx.stroke();
  }

  // Horizontal binder rings mimicking Balinese circular rattan design
  ctx.strokeStyle = "rgba(102, 51, 0, 0.35)";
  ctx.lineWidth = 3;
  for (let r = 40; r < width * 0.7; r += 24) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Star-burst structural rattan spines
  ctx.strokeStyle = "rgba(80, 40, 10, 0.4)";
  ctx.lineWidth = 2;
  const spinesCount = 16;
  for (let i = 0; i < spinesCount; i++) {
    const angle = (i * Math.PI * 2) / spinesCount;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * width, cy + Math.sin(angle) * height);
    ctx.stroke();
  }

  // Add the central ornate weaving node
  ctx.fillStyle = "#6B4423";
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#F5D6A0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.stroke();
}

// Draw Patung Kayu Ukir (Mahogany Wood Carving with leaf spirals)
export function drawPatungKayu(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Rich reddish Mahogany wood background
  ctx.fillStyle = "#4A1C0B";
  ctx.fillRect(0, 0, width, height);

  // Draw vertical wood grain lines
  ctx.strokeStyle = "rgba(40, 10, 2, 0.6)";
  for (let x = 0; x < width; x += 6) {
    ctx.lineWidth = Math.random() * 2 + 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    
    // Add organic wobbles to wood grain
    let currentX = x;
    ctx.moveTo(currentX, 0);
    for (let y = 10; y <= height; y += 15) {
      currentX += Math.sin(y / 30) * 1.5;
      ctx.lineTo(currentX, y);
    }
    ctx.stroke();
  }

  // Add warm spotlight from top-left
  const gradient = ctx.createRadialGradient(80, 80, 10, width/2, height/2, width);
  gradient.addColorStop(0, "rgba(220, 110, 50, 0.3)");
  gradient.addColorStop(0.5, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.6)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Draw carved organic scrolls (Jepara style leafy spirals)
  const drawCarvedScroll = (x: number, y: number, radius: number, startAngle: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(startAngle);

    // Embossed shading effect: draw shadow first then highlight
    const drawLeaf = (shadowOffset: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      
      // Main spiral stalk
      ctx.moveTo(shadowOffset, shadowOffset);
      ctx.bezierCurveTo(
        radius * 0.5 + shadowOffset, -radius * 0.2 + shadowOffset,
        radius * 0.8 + shadowOffset, radius * 0.2 + shadowOffset,
        radius + shadowOffset, -radius * 0.3 + shadowOffset
      );
      ctx.bezierCurveTo(
        radius * 0.7 + shadowOffset, -radius * 0.8 + shadowOffset,
        radius * 0.2 + shadowOffset, -radius * 0.5 + shadowOffset,
        shadowOffset, shadowOffset
      );
      ctx.fill();

      // Additional side leaf petal
      ctx.beginPath();
      ctx.moveTo(radius * 0.4 + shadowOffset, -radius * 0.1 + shadowOffset);
      ctx.quadraticCurveTo(
        radius * 0.7 + shadowOffset, -radius * 0.5 + shadowOffset,
        radius * 0.9 + shadowOffset, -radius * 0.8 + shadowOffset
      );
      ctx.quadraticCurveTo(
        radius * 0.5 + shadowOffset, -radius * 0.9 + shadowOffset,
        radius * 0.3 + shadowOffset, -radius * 0.4 + shadowOffset
      );
      ctx.fill();
    };

    // 1. Incised Shadow (deep dark carving crevice)
    drawLeaf(4, "#1E0802");
    // 2. Main Carved Surface (mid-tone wood)
    drawLeaf(1, "#8F3A15");
    // 3. Highlighted Edge (where light hits the carving bevel)
    ctx.strokeStyle = "rgba(240, 150, 80, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(radius * 0.5, -radius * 0.2, radius * 0.8, radius * 0.2, radius, -radius * 0.3);
    ctx.stroke();

    ctx.restore();
  };

  // Scatter complex carvings around
  drawCarvedScroll(120, 150, 80, 0);
  drawCarvedScroll(350, 200, 100, Math.PI * 0.7);
  drawCarvedScroll(180, 320, 75, Math.PI * 1.3);
  drawCarvedScroll(400, 360, 90, Math.PI * -0.4);
}

// Generate base64 Data URL for a given preset
export function generatePresetDataUrl(type: "batik" | "rotan" | "kayu"): string {
  // Create virtual canvas
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (!ctx) return "";

  if (type === "batik") {
    drawBatikMegaMendung(ctx, 512, 512);
  } else if (type === "rotan") {
    drawTasRotan(ctx, 512, 512);
  } else if (type === "kayu") {
    drawPatungKayu(ctx, 512, 512);
  }

  return canvas.toDataURL("image/jpeg", 0.85);
}
