import {
    calculateVelocity,
    mapRange,
    clamp,
    hslToRgb,
    generatePersonColor,
    distance
} from './utils.js';

/**
 * Represents a single trail snapshot in the buffer
 */
class TrailSnapshot {
    constructor(silhouette, personColor, velocity) {
        this.points = silhouette.points;
        this.centroid = silhouette.centroid;
        this.timestamp = silhouette.timestamp;
        this.velocity = velocity;
        this.personId = silhouette.id;
        this.baseHue = personColor;
        this.age = 0; // Will be updated each frame
    }

    getAlpha(maxAge) {
        // Base alpha from temporal decay
        const decayAlpha = 1 - (this.age / maxAge);

        // Velocity affects alpha: fast = more opaque, slow = more transparent
        const velocityAlpha = mapRange(this.velocity, 0, 5, 0.3, 1.0);

        return clamp(decayAlpha * velocityAlpha, 0, 1);
    }

    getBlurRadius() {
        // Fast movements = more blur (motion blur effect)
        // Slow movements = soft glow
        const baseBlur = mapRange(this.velocity, 0, 5, 8, 30);
        const ageBlur = mapRange(this.age, 0, 1000, 0, 5); // Increase blur with age

        return clamp(baseBlur + ageBlur, 0, 40);
    }

    getHue() {
        // Hue shifts based on velocity
        const velocityHueShift = mapRange(this.velocity, 0, 5, 0, 60);
        return (this.baseHue + velocityHueShift) % 360;
    }

    getSaturation() {
        // Higher velocity = more saturated
        return mapRange(this.velocity, 0, 5, 0.6, 1.0);
    }

    getLightness() {
        // Velocity affects brightness
        return mapRange(this.velocity, 0, 5, 0.4, 0.6);
    }

    getScale() {
        // Fast movements create stretched/skewed trails
        return 1 + mapRange(this.velocity, 0, 5, 0, 0.3);
    }
}

/**
 * Manages trail rendering with velocity-based effects
 */
export class TrailRenderer {
    constructor(width, height) {
        this.width = width;
        this.height = height;

        // Trail buffer - stores snapshots over time
        this.trailBuffer = [];
        this.maxTrailAge = 2000; // 2 seconds max trail age
        this.maxBufferSize = 120; // ~2 seconds at 60fps

        // Person tracking
        this.personTracking = new Map(); // personId -> { color, lastCentroid, lastTime }

        // Offscreen canvas for trail compositing
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCanvas.width = width;
        this.offscreenCanvas.height = height;
        this.offscreenCtx = this.offscreenCanvas.getContext('2d', {
            willReadFrequently: true,
            alpha: true
        });

        // Temp canvas for individual silhouettes
        this.tempCanvas = document.createElement('canvas');
        this.tempCanvas.width = width;
        this.tempCanvas.height = height;
        this.tempCtx = this.tempCanvas.getContext('2d', {
            willReadFrequently: true,
            alpha: true
        });

        this.lastUpdateTime = performance.now();
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.offscreenCanvas.width = width;
        this.offscreenCanvas.height = height;
        this.tempCanvas.width = width;
        this.tempCanvas.height = height;
    }

    update(segmentationData) {
        if (!segmentationData || !segmentationData.silhouettes) return;

        const currentTime = performance.now();
        const timeDelta = currentTime - this.lastUpdateTime;
        this.lastUpdateTime = currentTime;

        // Process each detected silhouette
        segmentationData.silhouettes.forEach(silhouette => {
            const personId = silhouette.id;
            let personData = this.personTracking.get(personId);

            // Initialize new person
            if (!personData) {
                const colorIndex = this.personTracking.size;
                personData = {
                    color: generatePersonColor(colorIndex),
                    lastCentroid: silhouette.centroid,
                    lastTime: currentTime,
                    velocity: 0
                };
                this.personTracking.set(personId, personData);
            }

            // Calculate velocity
            const velocity = calculateVelocity(
                personData.lastCentroid,
                silhouette.centroid,
                timeDelta
            );

            // Smooth velocity
            personData.velocity = personData.velocity * 0.7 + velocity * 0.3;

            // Add snapshot to trail buffer
            const snapshot = new TrailSnapshot(
                silhouette,
                personData.color,
                personData.velocity
            );

            this.trailBuffer.push(snapshot);

            // Update person tracking
            personData.lastCentroid = silhouette.centroid;
            personData.lastTime = currentTime;
        });

        // Clean up old snapshots
        this.trailBuffer = this.trailBuffer.filter(snapshot => {
            snapshot.age = currentTime - snapshot.timestamp;
            return snapshot.age < this.maxTrailAge;
        });

        // Limit buffer size
        if (this.trailBuffer.length > this.maxBufferSize) {
            this.trailBuffer = this.trailBuffer.slice(-this.maxBufferSize);
        }

        // Clean up inactive persons
        const activePeople = new Set(segmentationData.silhouettes.map(s => s.id));
        for (const [personId, data] of this.personTracking.entries()) {
            if (!activePeople.has(personId) &&
                currentTime - data.lastTime > 1000) {
                this.personTracking.delete(personId);
            }
        }
    }

    render(ctx) {
        // Clear main canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, this.width, this.height);

        if (this.trailBuffer.length === 0) return;

        // Clear offscreen canvas for compositing
        this.offscreenCtx.globalCompositeOperation = 'source-over';
        this.offscreenCtx.fillStyle = 'rgba(0, 0, 0, 0)';
        this.offscreenCtx.clearRect(0, 0, this.width, this.height);

        // Use additive blending for trails
        this.offscreenCtx.globalCompositeOperation = 'lighter';

        // Render each snapshot from oldest to newest
        this.trailBuffer.forEach(snapshot => {
            this.renderSnapshot(snapshot);
        });

        // Draw composited trails to main canvas
        ctx.drawImage(this.offscreenCanvas, 0, 0);

        // Add subtle vignette for cinematic effect
        this.renderVignette(ctx);
    }

    renderSnapshot(snapshot) {
        const alpha = snapshot.getAlpha(this.maxTrailAge);
        if (alpha <= 0.01) return;

        const blur = snapshot.getBlurRadius();
        const hue = snapshot.getHue();
        const saturation = snapshot.getSaturation();
        const lightness = snapshot.getLightness();
        const scale = snapshot.getScale();

        // Convert HSL to RGB
        const rgb = hslToRgb(hue, saturation, lightness);
        const color = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;

        // Clear temp canvas
        this.tempCtx.clearRect(0, 0, this.width, this.height);

        // Apply blur
        this.tempCtx.filter = `blur(${blur}px)`;

        // Draw silhouette points
        this.tempCtx.fillStyle = color;

        const centroid = snapshot.centroid;
        const videoAspect = this.width / this.height;

        snapshot.points.forEach(point => {
            // Map from video coordinates to canvas coordinates
            const x = (point.x / 1280) * this.width;
            const y = (point.y / 720) * this.height;

            // Apply scale and skew based on velocity
            const dx = x - (centroid.x / 1280) * this.width;
            const dy = y - (centroid.y / 720) * this.height;

            const scaledX = (centroid.x / 1280) * this.width + dx * scale;
            const scaledY = (centroid.y / 720) * this.height + dy * scale;

            // Draw as small circle (point size varies with velocity)
            const pointSize = mapRange(snapshot.velocity, 0, 5, 2, 6);
            this.tempCtx.beginPath();
            this.tempCtx.arc(scaledX, scaledY, pointSize, 0, Math.PI * 2);
            this.tempCtx.fill();
        });

        // Reset filter
        this.tempCtx.filter = 'none';

        // Composite to offscreen canvas with additive blending
        this.offscreenCtx.drawImage(this.tempCanvas, 0, 0);
    }

    renderVignette(ctx) {
        // Subtle radial gradient vignette
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = Math.max(this.width, this.height) * 0.8;

        const gradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, radius
        );

        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);
    }
}
