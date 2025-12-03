import { SegmentationEngine } from './segmentation.js';
import { TrailRenderer } from './trails.js';
import { initWebcam, updateStatus } from './utils.js';

class SilhouetteTrailApp {
    constructor() {
        this.webcam = document.getElementById('webcam');
        this.mainCanvas = document.getElementById('mainCanvas');
        this.mainCtx = this.mainCanvas.getContext('2d', { willReadFrequently: true });
        this.previewCanvas = document.getElementById('previewCanvas');
        this.previewCtx = this.previewCanvas.getContext('2d');
        this.toggleBtn = document.getElementById('toggleBtn');

        this.isRunning = false;
        this.segmentationEngine = null;
        this.trailRenderer = null;

        this.setupCanvas();
        this.setupEventListeners();
        this.init();
    }

    setupCanvas() {
        // Set main canvas to full window size
        this.mainCanvas.width = window.innerWidth;
        this.mainCanvas.height = window.innerHeight;

        // Set preview canvas size
        this.previewCanvas.width = 160;
        this.previewCanvas.height = 120;

        // Handle window resize
        window.addEventListener('resize', () => {
            this.mainCanvas.width = window.innerWidth;
            this.mainCanvas.height = window.innerHeight;
            if (this.trailRenderer) {
                this.trailRenderer.resize(this.mainCanvas.width, this.mainCanvas.height);
            }
        });
    }

    setupEventListeners() {
        this.toggleBtn.addEventListener('click', () => {
            if (this.isRunning) {
                this.stop();
            } else {
                this.start();
            }
        });
    }

    async init() {
        try {
            console.log('Starting initialization...');

            updateStatus('Requesting camera access...');
            await initWebcam(this.webcam);
            console.log('✓ Camera initialized');

            updateStatus('Loading AI model (this may take 10-20 seconds)...');
            this.segmentationEngine = new SegmentationEngine();
            await this.segmentationEngine.init();
            console.log('✓ Segmentation engine ready');

            this.trailRenderer = new TrailRenderer(this.mainCanvas.width, this.mainCanvas.height);
            console.log('✓ Trail renderer ready');

            updateStatus('Ready! Click Start to begin');
            this.toggleBtn.textContent = 'Start';
            this.toggleBtn.disabled = false;
            console.log('✓ App ready');
        } catch (error) {
            console.error('✗ Initialization error:', error);
            updateStatus('Error: ' + error.message);
            this.toggleBtn.textContent = 'Failed';
            this.toggleBtn.disabled = true;
        }
    }

    async start() {
        if (!this.segmentationEngine || this.isRunning) return;

        this.isRunning = true;
        this.toggleBtn.textContent = 'Stop';
        this.toggleBtn.classList.add('active');
        updateStatus('Running');

        this.animate();
    }

    stop() {
        this.isRunning = false;
        this.toggleBtn.textContent = 'Start';
        this.toggleBtn.classList.remove('active');
        updateStatus('Stopped');
    }

    async animate() {
        if (!this.isRunning) return;

        try {
            // Perform segmentation
            const segmentationData = await this.segmentationEngine.segment(this.webcam);

            if (segmentationData) {
                // Update trail renderer with new segmentation data
                this.trailRenderer.update(segmentationData);

                // Render trails to main canvas
                this.trailRenderer.render(this.mainCtx);

                // Update preview
                this.updatePreview(segmentationData);
            } else {
                // No segmentation data, just render existing trails
                this.trailRenderer.render(this.mainCtx);

                // Still update preview with webcam
                const { width, height } = this.previewCanvas;
                this.previewCtx.save();
                this.previewCtx.scale(-1, 1);
                this.previewCtx.drawImage(this.webcam, -width, 0, width, height);
                this.previewCtx.restore();
            }
        } catch (error) {
            console.error('Animation error:', error);
        }

        // Continue animation loop
        requestAnimationFrame(() => this.animate());
    }

    updatePreview(segmentationData) {
        const { width, height } = this.previewCanvas;

        // Draw webcam feed
        this.previewCtx.save();
        this.previewCtx.scale(-1, 1);
        this.previewCtx.drawImage(this.webcam, -width, 0, width, height);
        this.previewCtx.restore();

        // Overlay faint silhouette outlines
        if (segmentationData.silhouettes && segmentationData.silhouettes.length > 0) {
            this.previewCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.previewCtx.lineWidth = 1;

            segmentationData.silhouettes.forEach(silhouette => {
                if (silhouette.contour && silhouette.contour.length > 0) {
                    this.previewCtx.beginPath();

                    const scaleX = width / this.webcam.videoWidth;
                    const scaleY = height / this.webcam.videoHeight;

                    silhouette.contour.forEach((point, i) => {
                        const x = width - point.x * scaleX; // Mirror
                        const y = point.y * scaleY;

                        if (i === 0) {
                            this.previewCtx.moveTo(x, y);
                        } else {
                            this.previewCtx.lineTo(x, y);
                        }
                    });

                    this.previewCtx.closePath();
                    this.previewCtx.stroke();
                }
            });
        }
    }
}

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new SilhouetteTrailApp());
} else {
    new SilhouetteTrailApp();
}
