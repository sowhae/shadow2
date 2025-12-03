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
            // Load MediaPipe Vision tasks
            const vision = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
            );

            // Create image segmenter with multiclass mode for multiple people
            this.segmenter = await ImageSegmenter.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite',
                    delegate: 'GPU'
                },
                outputCategoryMask: true,
                outputConfidenceMasks: false,
                runningMode: 'VIDEO'
            });

            console.log('Segmentation engine initialized');
        } catch (error) {
            console.error('Failed to initialize segmentation:', error);
            throw error;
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
        // 1 = person 1
        // 2 = person 2, etc.

        // Find all unique person IDs
        const personIds = new Set();
        for (let i = 0; i < maskData.length; i++) {
            if (maskData[i] > 0) {
                personIds.add(maskData[i]);
            }
        }

        // Create silhouette data for each person
        personIds.forEach(personId => {
            const points = [];
            const maskPoints = [];

            // Extract all points belonging to this person
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const idx = y * width + x;
                    if (maskData[idx] === personId) {
                        points.push({ x, y });

                        // Sample points for mask (not every pixel, for performance)
                        if (x % 2 === 0 && y % 2 === 0) {
                            maskPoints.push({ x, y });
                        }
                    }
                }
            }

            if (points.length > 100) { // Minimum threshold
                // Calculate centroid
                const centroid = calculateCentroid(maskPoints);

                // Extract contour (simplified boundary points)
                const contour = this.extractContour(maskData, width, height, personId);

                silhouettes.push({
                    id: personId,
                    centroid,
                    points: maskPoints, // Sampled points for rendering
                    contour, // Boundary points
                    timestamp,
                    area: points.length
                });
            }
        });

        return silhouettes;
    }

    extractContour(maskData, width, height, personId) {
        const contour = [];

        // Simple contour extraction: find edge pixels
        for (let y = 1; y < height - 1; y += 2) { // Sample every other row for performance
            for (let x = 1; x < width - 1; x += 2) {
                const idx = y * width + x;

                if (maskData[idx] === personId) {
                    // Check if this is an edge pixel (has a neighbor that's different)
                    const isEdge =
                        maskData[idx - 1] !== personId ||
                        maskData[idx + 1] !== personId ||
                        maskData[idx - width] !== personId ||
                        maskData[idx + width] !== personId;

                    if (isEdge) {
                        contour.push({ x, y });
                    }
                }
            }
        }

        return contour;
    }
}
