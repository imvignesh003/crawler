export default class ScoreAggregator {
    /**
     * Aggregates windowed probabilities for a single page.
     * @param {number[]} probabilities
     * @returns {Object}
     */
    static aggregatePageScore(probabilities) {
        if (!probabilities || probabilities.length === 0) return { score: 0, mean: 0, max: 0, count: 0 };

        const sum = probabilities.reduce((a, b) => a + b, 0);
        const mean = sum / probabilities.length;
        const max = Math.max(...probabilities);

        // We use a blend of max and mean for the "representative" page score
        // Max captures bursts of malicious activity, while mean captures persistent behavior
        const weightedScore = (max * 0.7) + (mean * 0.3);

        return {
            score: weightedScore,
            mean,
            max,
            count: probabilities.length,
            raw: probabilities
        };
    }

    /**
     * Performs statistical analysis on a set of page scores for a domain.
     * @param {number[]} scores
     * @returns {Object}
     */
    static analyzeDomainScores(scores) {
        if (scores.length === 0) return null;

        const mean = this.calculateMean(scores);
        const stdDev = this.calculateStdDev(scores, mean);
        const median = this.calculateMedian(scores);
        const mad = this.calculateMAD(scores, median);
        const iqr = this.calculateIQR(scores);

        const analysis = {
            mean,
            stdDev,
            median,
            mad,
            iqr: iqr.value,
            outliers: {
                zScore: this.getZScoreOutliers(scores, mean, stdDev),
                mad: this.getMADOutliers(scores, median, mad),
                iqr: this.getIQROutliers(scores, iqr)
            }
        };

        return analysis;
    }

    static calculateMean(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    static calculateStdDev(arr, mean) {
        if (arr.length < 2) return 0;
        const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (arr.length - 1);
        return Math.sqrt(variance);
    }

    static calculateMedian(arr) {
        const sorted = [...arr].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    }

    static calculateMAD(arr, median) {
        const deviations = arr.map(x => Math.abs(x - median));
        return this.calculateMedian(deviations);
    }

    static calculateIQR(arr) {
        const sorted = [...arr].sort((a, b) => a - b);
        const q1 = this.calculateMedian(sorted.slice(0, Math.floor(sorted.length / 2)));
        const q3 = this.calculateMedian(sorted.slice(Math.ceil(sorted.length / 2)));
        const iqr = q3 - q1;
        return { q1, q3, value: iqr };
    }

    static getZScoreOutliers(scores, mean, stdDev, threshold = 2) {
        if (stdDev === 0) return [];
        return scores
            .map((s, i) => ({ score: s, index: i, z: (s - mean) / stdDev }))
            .filter(o => Math.abs(o.z) > threshold);
    }

    static getMADOutliers(scores, median, mad, threshold = 3) {
        // Modified Z-score using MAD: 0.6745 * (x - median) / MAD
        if (mad === 0) return [];
        return scores
            .map((s, i) => ({ score: s, index: i, mz: (0.6745 * (s - median)) / mad }))
            .filter(o => Math.abs(o.mz) > threshold);
    }

    static getIQROutliers(scores, iqrRange, factor = 1.5) {
        const { q1, q3, value } = iqrRange;
        return scores
            .map((s, i) => ({ score: s, index: i }))
            .filter(o => o.score < (q1 - factor * value) || o.score > (q3 + factor * value));
    }

    /**
     * Updates Bayesian belief (Alpha/Beta) based on a new page probability.
     * Use a Beta distribution where Alpha = 1 + sum(prob) and Beta = 1 + sum(1-prob).
     * @param {Object} belief {alpha, beta}
     * @param {number} probability
     * @returns {Object} Updated belief
     */
    static updateBayesianBelief(belief, probability) {
        return {
            alpha: belief.alpha + probability,
            beta: belief.beta + (1 - probability)
        };
    }

    /**
     * Calculates domain-level metrics from Bayesian belief.
     * @param {Object} belief {alpha, beta}
     * @returns {Object} {probability, variance, confidenceInterval}
     */
    static calculateBayesianMetrics(belief) {
        const { alpha, beta } = belief;
        const total = alpha + beta;
        const probability = alpha / total;
        const variance = (alpha * beta) / (Math.pow(total, 2) * (total + 1));

        // Simple 95% confidence interval approximation: mean +/- 2*stdDev
        const stdDev = Math.sqrt(variance);

        return {
            probability,
            variance,
            stdDev,
            confidenceInterval: [
                Math.max(0, probability - 2 * stdDev),
                Math.min(1, probability + 2 * stdDev)
            ]
        };
    }
}
