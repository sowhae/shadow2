# Silhouette Trails

A full-body webcam segmentation experience that creates mesmerizing motion-based silhouette trails. Fast movements generate long neon streaks that stretch and skew, while slow movements leave soft, glowing halos. Multiple people create separate color streams that blend additively, producing woven patterns of light.

## Features

- **Real-time body segmentation** using MediaPipe's selfie segmentation
- **Velocity-based visual effects**:
  - Trail alpha controlled by movement speed and temporal decay
  - Dynamic blur: motion blur for fast movement, soft glow for slow
  - Hue shifting based on instantaneous velocity
  - Scale/stretch effects for dynamic motion
- **Multi-person tracking** with separate color streams per person
- **Additive blending** creates beautiful overlapping color patterns
- **Minimal UI** with small camera preview and faint silhouette outlines
- **Cinematic lighting** with subtle vignette effect

## How It Works

### Segmentation
The app uses MediaPipe's Image Segmentation model to detect people in real-time from the webcam feed. Each person is assigned a unique ID and color.

### Motion Tracking
For each detected person, the system:
1. Calculates the centroid (center point) of their silhouette
2. Computes velocity by comparing centroid positions across frames
3. Smooths velocity to avoid jittery effects

### Trail Buffer
Silhouette snapshots are stored in a temporal buffer (2 seconds, ~120 frames). Each snapshot contains:
- Point cloud of the silhouette
- Centroid position
- Instantaneous velocity
- Person ID and color
- Timestamp

### Visual Effects
Each trail snapshot is rendered with effects driven by:

**Velocity:**
- **Fast movements** (high velocity):
  - High opacity trails
  - Strong motion blur (long streaks)
  - Hue shift toward warmer colors
  - Scale/stretch for elongation

- **Slow movements** (low velocity):
  - Lower opacity
  - Soft glow (subtle blur)
  - Base hue color
  - No stretching

**Temporal Decay:**
- Older snapshots fade out over 2 seconds
- Blur increases slightly with age
- Creates natural trailing effect

**Multi-person:**
- Each person gets a unique hue (using golden ratio distribution)
- Colors blend additively where silhouettes overlap
- Creates woven light patterns

## Quick Start

### Prerequisites
- Node.js (v16 or later)
- A webcam
- Modern browser (Chrome, Edge, or Firefox)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Then open the URL shown in the terminal (typically `http://localhost:5173`).

### Usage

1. **Grant camera permission** when prompted
2. Wait for the model to load (~5-10 seconds)
3. Click **Start** button
4. Move in front of the camera:
   - **Fast movements**: Create long neon streaks
   - **Slow movements**: Create soft glowing halos
   - **Dance or gesture**: Create dynamic light paintings
5. Try with multiple people to see color blending!

## Technical Details

### Architecture

```
app.js              → Main application orchestration
segmentation.js     → MediaPipe body segmentation
trails.js           → Trail buffer and rendering engine
utils.js            → Helper functions (velocity, color, math)
```

### Performance

- Runs at 30-60 FPS on modern hardware
- GPU-accelerated segmentation via WebGL
- Optimized point sampling (50% reduction)
- Efficient canvas compositing

### Browser Compatibility

- Chrome/Edge: ✅ Recommended
- Firefox: ✅ Supported
- Safari: ⚠️ May have MediaPipe compatibility issues

## Customization

You can adjust various parameters in `trails.js`:

```javascript
// Trail duration
this.maxTrailAge = 2000; // milliseconds

// Buffer size
this.maxBufferSize = 120; // frames

// Velocity ranges (in mapRange calls)
// Fast velocity threshold: 5 pixels/ms
// Adjust for more/less sensitivity
```

Color palette can be modified in `utils.js`:
```javascript
export function generatePersonColor(index) {
    // Change golden ratio or add custom hue offsets
    const goldenRatio = 0.618033988749895;
    const hue = (index * goldenRatio * 360) % 360;
    return hue;
}
```

## Tips for Best Results

- **Lighting**: Use good ambient lighting for better segmentation
- **Background**: Plain backgrounds work best
- **Distance**: Stand 4-6 feet from camera
- **Movement**: Try dance, gestures, flowing motions
- **Multiple people**: Stand in different areas to see color blending

## License

MIT
