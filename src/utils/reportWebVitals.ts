import { type Metric, onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";

let initialized = false;

const reportWebVitals = (onPerfEntry?: (metric: Metric) => void) => {
  if (initialized) return;
  initialized = true;

  if (onPerfEntry && onPerfEntry instanceof Function) {
    // Core Web Vitals
    onCLS(onPerfEntry);
    onINP(onPerfEntry);
    onLCP(onPerfEntry);
    // Other metrics
    onFCP(onPerfEntry);
    onTTFB(onPerfEntry);
  }
};

export default reportWebVitals;
