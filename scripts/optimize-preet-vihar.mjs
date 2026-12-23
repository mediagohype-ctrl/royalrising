// Optimizes and converts the Preet Vihar site photographs into web-ready WebP files.
// - Skips the two white-bordered duplicate JPEGs ((5).jpg and (9).jpg) in favor of clean PNG originals
// - Trims the feathered white border from (13).jpg
// - Applies subtle, exposure-aware tonal enhancement (gentle shadow lift, local contrast, saturation balance, sharpening)
// - Upscales with Lanczos3 to crisp responsive target widths (1920px landscape, 1080px portrait)
// - Encodes as optimized WebP (quality 86, effort 6)
// - Saves output to public/images/projects/preet-vihar-site/
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC_DIR = "public/Preet Vihar Site image";
const OUT_DIR = "public/images/projects/preet-vihar-site";
const PREFIX = "Dark Grey Minimalist Grainy Gradient Man Photography Online Portfolio ";

fs.mkdirSync(OUT_DIR, { recursive: true });

// [source suffix, output basename, optional crop, optional tone override]
const assets = [
  // Landscape wide interior views (1920px wide)
  { src: "(3).png", name: "open-living-dining", alt: "Open-plan living, dining and kitchen island with reflective black ceiling" },
  { src: "(2).png", name: "living-room-statues", alt: "Main living room with white sectional, chandelier and sculpted marble statues" },
  { src: "(20).jpg", name: "living-dining-wide", alt: "Wide view of the living and dining room with emerald chairs and backlit spiritual feature wall" },
  { src: "(12).jpg", name: "kitchen-island-dining", alt: "Kitchen island bar and dining area with veined marble flooring" },
  { src: "(6).jpg", name: "wood-kitchen-dining", alt: "Warm timber and brass open kitchen with island counter and dining table" },
  { src: "(4).png", name: "foyer-jaali-doors", alt: "Foyer corridor featuring carved jaali doors, display cabinet and brass accents" },
  { src: "(4).jpg", name: "family-lounge-wide", alt: "Family lounge with curved sectional, teal accent chairs and coffered wood ceiling" },
  { src: "(1).png", name: "master-bedroom-gold", alt: "Master bedroom with backlit gold-framed headboard and fluted wall panelling" },
  { src: "(14).jpg", name: "bedroom-diamond-headboard", alt: "Bedroom with diamond-stitched headboard and textured brick feature wall" },
  { src: "(19).jpg", name: "bedroom-purple-tufted", alt: "Bedroom with arched purple tufted velvet headboard and patterned armchairs" },
  { src: "(7).jpg", name: "bedroom-monochrome", alt: "Monochrome bedroom with vertical slatted headboard and backlit panels", tone: { brightness: 1.16, saturation: 1.06, linearA: 1.05, linearB: 5, clahe: true } },
  { src: "(3).jpg", name: "fluted-kitchen", alt: "Curved blush fluted modular kitchen cabinetry with dark granite backsplash", tone: { brightness: 1.12, saturation: 1.06, linearA: 1.04, linearB: 3, clahe: true } },

  // Portrait interior & detail views (1080px wide)
  { src: "(1).jpg", name: "kitchen-bar-closeup", alt: "Close-up of the curved marble kitchen island bar with brass stools" },
  { src: "(10).jpg", name: "family-lounge-vertical", alt: "Vertical view of the family lounge with coffered wood ceiling and seating" },
  { src: "(8).jpg", name: "display-cabinet", alt: "Illuminated bronze and glass display cabinet beside a carved entrance door" },
  { src: "(16).jpg", name: "mandir-sanctuary", alt: "Backlit carved temple sanctuary reflected in glossy marble flooring", tone: { brightness: 1.06, saturation: 1.08, linearA: 1.1, linearB: -6, clahe: true } },
  { src: "(21).jpg", name: "pooja-niche", alt: "Illuminated pooja niche with backlit golden Devanagari calligraphy" },
  { src: "(2).jpg", name: "bedroom-mirror-suite", alt: "Bedroom suite with bronze mirror feature wall and geometric ceiling lighting" },
  { src: "(17).jpg", name: "bedroom-jaali-wall", alt: "Guest bedroom with white jaali headboard wall and warm cove lighting" },
  { src: "(13).jpg", name: "bedroom-mandala-wall", alt: "Bedroom with ornate dark mandala feature wall and upholstered bed", crop: { left: 16, top: 11, width: 558, height: 851 } },
  { src: "(18).jpg", name: "bathroom-vanity", alt: "Marble bathroom vanity with arched backlit mirror and pendant lighting", tone: { brightness: 1.24, saturation: 1.08, linearA: 1.06, linearB: 6, clahe: true } },
];

const results = [];

for (const item of assets) {
  const inputPath = path.join(SRC_DIR, PREFIX + item.src);
  const outputPath = path.join(OUT_DIR, `${item.name}.webp`);

  const srcStat = fs.statSync(inputPath);
  const meta = await sharp(inputPath).metadata();
  const isLandscape = (item.crop ? item.crop.width : meta.width) > (item.crop ? item.crop.height : meta.height);
  const targetW = isLandscape ? 1920 : 1080;

  let pipeline = sharp(inputPath).rotate();

  if (item.crop) {
    pipeline = pipeline.extract(item.crop);
  }

  // Subtle adaptive tone enhancement without blowing highlights or over-saturating.
  const tone = item.tone ?? { brightness: 1.03, saturation: 1.05, linearA: 1.03, linearB: -2, clahe: false };

  if (tone.clahe) {
    pipeline = pipeline.clahe({ width: 48, height: 48, maxSlope: 2 });
  }

  pipeline = pipeline
    .linear(tone.linearA, tone.linearB)
    .modulate({ brightness: tone.brightness, saturation: tone.saturation })
    .resize({ width: targetW, kernel: "lanczos3" })
    .sharpen({ sigma: 0.75, m1: 0.45, m2: 1.2 });

  const info = await pipeline
    .webp({ quality: 86, effort: 6, smartSubsample: true })
    .toFile(outputPath);

  const outStat = fs.statSync(outputPath);
  const kbIn = Math.round(srcStat.size / 1024);
  const kbOut = Math.round(outStat.size / 1024);
  const pct = Math.round((1 - outStat.size / srcStat.size) * 100);
  console.log(
    `✓ ${item.name.padEnd(28)} ${meta.width}x${meta.height} -> ${info.width}x${info.height} | ${String(kbIn).padStart(4)}KB -> ${String(kbOut).padStart(3)}KB (${pct >= 0 ? "-" : "+"}${Math.abs(pct)}%)`
  );
  results.push({ ...item, width: info.width, height: info.height, kbIn, kbOut });
}

const totalIn = results.reduce((s, r) => s + r.kbIn, 0);
const totalOut = results.reduce((s, r) => s + r.kbOut, 0);
console.log(`\nDone: ${results.length} images | ${totalIn}KB (${(totalIn / 1024).toFixed(2)}MB) -> ${totalOut}KB (${(totalOut / 1024).toFixed(2)}MB)`);
