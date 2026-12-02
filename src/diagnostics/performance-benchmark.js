(function (root) {
  class FrameBenchmark {
    constructor() {
      this.previousTime = null;
      this.sampleStart = null;
      this.sampleFrames = 0;
      this.sampleMs = 0;
      this.durations = [];
      this.fps = 0;
      this.averageFrameMs = 0;
      this.p95FrameMs = 0;
    }

    reset() {
      this.previousTime = null;
      this.sampleStart = null;
      this.sampleFrames = 0;
      this.sampleMs = 0;
    }

    update(now, active) {
      if (!active) {
        this.reset();
        return false;
      }
      if (this.previousTime === null) {
        this.previousTime = now;
        this.sampleStart = now;
        return false;
      }

      const frameMs = Math.max(0, now - this.previousTime);
      this.previousTime = now;
      this.sampleFrames++;
      this.sampleMs += frameMs;
      this.durations.push(frameMs);
      if (this.durations.length > 600) this.durations.shift();

      if (now - this.sampleStart < 1000) return false;

      this.fps = this.sampleFrames
        ? this.sampleFrames * 1000 / (now - this.sampleStart)
        : 0;
      this.averageFrameMs = this.sampleFrames
        ? this.sampleMs / this.sampleFrames
        : 0;
      const sorted = [...this.durations].sort((a, b) => a - b);
      this.p95FrameMs = sorted.length
        ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * .95))]
        : 0;
      this.sampleStart = now;
      this.sampleFrames = 0;
      this.sampleMs = 0;
      return true;
    }

    snapshot(metadata = {}) {
      return {
        fps: this.fps,
        averageFrameMs: this.averageFrameMs,
        p95FrameMs: this.p95FrameMs,
        ...metadata
      };
    }
  }

  root.FTHPerformanceBenchmark = FrameBenchmark;
})(window);
