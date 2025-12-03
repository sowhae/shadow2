import { ImageSegmenter, FilesetResolver } from '@mediapipe/tasks-vision';
import { calculateCentroid } from './utils.js';

export class SegmentationEngine {
    constructor() {
        this.segmenter = null;
        this.canvas = document.getElementById('segmentationCanvas');
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        this.lastTime = performance.now();
    }

    async init() {
        try {
            console.log('Loading MediaPipe Vision tasks...');

            // Load MediaPipe Vision tasks
            const vision = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm'
            );

            console.log('Creating image segmenter...');

            // Create image segmenter - using standard selfie segmentation
            this.segmenter = await ImageSegmenter.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
                    delegate: 'GPU'
                },
                outputCategoryMask: true,
                outputConfidenceMasks: false,
                runningMode: 'VIDEO'
            });

            console.log('✓ Segmentation engine initialized successfully');
        } catch (error) {
            console.error('✗ Failed to initialize segmentation:', error);
            throw new Error('Failed to load segmentation model: ' + error.message);
        }
    }

    async segment(videoElement) {
        if (!this.segmenter || !videoElement.videoWidth) return null;

        try {
            const currentTime = performance.now();

            // Set canvas size to match video
            if (this.canvas.width !== videoElement.videoWidth ||
                this.canvas.height !== videoElement.videoHeight) {
                this.canvas.width = videoElement.videoWidth;
                this.canvas.height = videoElement.videoHeight;
            }

            // Perform segmentation
            const result = this.segmenter.segmentForVideo(videoElement, currentTime);

            if (!result || !result.categoryMask) {
                return null;
            }

            // Extract silhouettes from category mask
            const silhouettes = this.extractSilhouettes(
                result.categoryMask,
                videoElement.videoWidth,
                videoElement.videoHeight,
                currentTime
            );

            return {
                silhouettes,
                timestamp: currentTime,
                width: videoElement.videoWidth,
                height: videoElement.videoHeight
            };
        } catch (error) {
            console.error('Segmentation error:', error);
            return null;
        }
    }

    extractSilhouettes(categoryMask, width, height, timestamp) {
        const maskData = categoryMask.getAsUint8Array();
        const silhouettes = [];

        // MediaPipe selfie segmentation categories:
        // 0 = background
        // 1 = person (or hair)
        // For multi-person, we'll detect connected components

        const points = [];
        const maskPoints = [];

        // Extract all person pixels
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * width + x;
                if (maskData[idx] > 0) {
                    points.push({ x, y });

                    // Sample points for mask (not every pixel, for performance)
                    if (x % 3 === 0 && y % 3 === 0) {
                        maskPoints.push({ x, y });
                    }
                }
            }
        }

        if (points.length > 100) { // Minimum threshold
            // For now, treat all detected pixels as one person
            // In future, could add connected component analysis for multi-person
            const centroid = calculateCentroid(maskPoints);
            const contour = this.extractContour(maskData, width, height, 1);

            silhouettes.push({
                id: 1, // Single person for now
                centroid,
                points: maskPoints,
                contour,
                timestamp,
                area: points.length
            });
        }

        return silhouettes;
    }

    extractContour(maskData, width, height, personId) {
        const contour = [];

        // Simple contour extraction: find edge pixels
        for (let y = 1; y < height - 1; y += 3) { // Sample every 3rd row for performance
            for (let x = 1; x < width - 1; x += 3) {
                const idx = y * width + x;

                if (maskData[idx] > 0) {
                    // Check if this is an edge pixel (has a neighbor that's background)
                    const isEdge =
                        maskData[idx - 1] === 0 ||
                        maskData[idx + 1] === 0 ||
                        maskData[idx - width] === 0 ||
                        maskData[idx + width] === 0;

                    if (isEdge) {
                        contour.push({ x, y });
                    }
                }
            }
        }

        return contour;
    }
}
