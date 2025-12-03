/**
 * Initialize webcam and return stream
 */
export async function initWebcam(videoElement) {
    try {
        console.log('Requesting webcam access...');

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user'
            },
            audio: false
        });

        console.log('Webcam access granted');
        videoElement.srcObject = stream;

        // Wait for video to be ready
        return new Promise((resolve, reject) => {
            videoElement.onloadedmetadata = () => {
                console.log(`Video loaded: ${videoElement.videoWidth}x${videoElement.videoHeight}`);
                videoElement.play()
                    .then(() => {
                        console.log('Video playing');
                        resolve(stream);
                    })
                    .catch(reject);
            };
            videoElement.onerror = (e) => {
                console.error('Video error:', e);
                reject(e);
            };

            // Timeout after 10 seconds
            setTimeout(() => reject(new Error('Webcam initialization timeout')), 10000);
        });
    } catch (error) {
        console.error('Webcam error:', error);
        if (error.name === 'NotAllowedError') {
            throw new Error('Camera permission denied. Please allow camera access.');
        } else if (error.name === 'NotFoundError') {
            throw new Error('No camera found. Please connect a webcam.');
        } else {
            throw new Error('Failed to access webcam: ' + error.message);
        }
    }
}

/**
 * Update status text in UI
 */
export function updateStatus(text) {
    const statusElement = document.getElementById('status');
    if (statusElement) {
        statusElement.textContent = text;
    }
}

/**
 * Calculate centroid of a set of points
 */
export function calculateCentroid(points) {
    if (!points || points.length === 0) return null;

    let sumX = 0, sumY = 0;
    points.forEach(p => {
        sumX += p.x;
        sumY += p.y;
    });

    return {
        x: sumX / points.length,
        y: sumY / points.length
    };
}

/**
 * Calculate distance between two points
 */
export function distance(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate velocity magnitude from two centroids and time delta
 */
export function calculateVelocity(prevCentroid, currentCentroid, timeDelta) {
    if (!prevCentroid || !currentCentroid || timeDelta === 0) return 0;

    const dist = distance(prevCentroid, currentCentroid);
    return dist / timeDelta; // pixels per millisecond
}

/**
 * Map a value from one range to another
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * HSL to RGB conversion
 */
export function hslToRgb(h, s, l) {
    h = h % 360;
    s = clamp(s, 0, 1);
    l = clamp(l, 0, 1);

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r, g, b;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

/**
 * Generate a random hue for a person
 */
export function generatePersonColor(index) {
    // Use golden ratio for nice color distribution
    const goldenRatio = 0.618033988749895;
    const hue = (index * goldenRatio * 360) % 360;
    return hue;
}
