# PWA Icon Instructions

The PWA requires two icon files to be created:

## Required Icons:

1. **icon-192.png** (192x192 pixels)
2. **icon-512.png** (512x512 pixels)

## How to Create Icons:

### Option 1: Use an Online Generator (Easiest)
1. Visit: https://realfavicongenerator.net/ or https://www.pwabuilder.com/imageGenerator
2. Upload a logo or design
3. Download the generated icons
4. Rename to `icon-192.png` and `icon-512.png`
5. Place in the same folder as `generator-dashboard.html`

### Option 2: Create Manually
Use any image editor (Photoshop, GIMP, Canva, etc.):

**Design Suggestions:**
- ⚡ Lightning bolt icon (represents power/generator)
- 🔧 Wrench or gear icon (represents control/machinery)
- 🏭 Generator silhouette
- Simple text: "GEN" or "5000"
- Color scheme: Blue (#60a5fa) on dark background (#0f172a)

**Requirements:**
- Square format (192x192 or 512x512)
- PNG format with transparency (optional)
- Simple, recognizable design (icons are small on mobile)
- High contrast for visibility

### Option 3: Simple Placeholder (Quick Start)

Create a simple colored square with text using any image tool:
- Background: Dark blue (#0f172a)
- Text: "GEN" in white/blue
- Font: Bold, centered
- Export as PNG

## Quick Testing Without Icons:

The PWA will work without icons, but:
- Browser may show a default icon
- Home screen icon will be generic
- Install experience won't be as polished

**To test immediately:**
1. Comment out icon lines in `generator-dashboard.html` (lines 19-21)
2. Remove icon references in `manifest.json`
3. PWA will install with default browser icon

## File Structure:

```
esphome-gen-control/
├── generator-dashboard.html   (updated with PWA support)
├── manifest.json              (PWA configuration)
├── sw.js                      (Service worker)
├── icon-192.png              (← CREATE THIS)
└── icon-512.png              (← CREATE THIS)
```

## Icon Design Tips:

- **Keep it simple** - Complex designs don't show well at small sizes
- **Use symbols** - Lightning bolt, power button, generator outline
- **High contrast** - Icon must be visible on various backgrounds
- **No text** (unless very large/simple) - Hard to read when small
- **Test on mobile** - View at actual size before finalizing

## Temporary Solution:

Until you create custom icons, you can:
1. Download generic power/generator icons from sites like:
   - https://www.flaticon.com (search "generator" or "power")
   - https://icons8.com (search "generator")
2. Resize to 192x192 and 512x512
3. Save as `icon-192.png` and `icon-512.png`
