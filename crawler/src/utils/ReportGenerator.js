import fs from 'fs';
export default class ReportGenerator {
    static generateFinalReport(crawlResults, domainAnalysis, outputPath) {
        const stats = this.computeReportStats(crawlResults);
        const domain = crawlResults[0]?.url ? new URL(crawlResults[0].url).hostname : 'N/A';

        let md = `# Security Analysis Report v2.0\n\n`;
        md += `## 📊 Executive Summary\n\n`;
        md += `| Attribute | Details |\n`;
        md += `| :--- | :--- |\n`;
        md += `| **Target Domain** | \`${domain}\` |\n`;
        md += `| **Domain Health Score** | ${this.renderHealthScore(stats.healthScore)} |\n`;
        md += `| **Total Pages Crawled** | ${crawlResults.length} |\n`;
        md += `| **Anomalous Pages Identified** | ${this.getCountStatus(stats.anomalyCount)} |\n`;
        md += `| **Report Generation Time** | ${new Date().toLocaleString()} |\n\n`;

        md += `## 🧬 Domain-Level Statistical DNA\n\n`;
        md += `This section details the statistical distribution of security scores across the domain. High variance or MAD indicates a diverse threat profile.\n\n`;
        md += `| Metric | Value | Description |\n`;
        md += `| :--- | :--- | :--- |\n`;
        md += `| **Mean Score** | ${domainAnalysis.mean.toFixed(4)} | Average risk level of the domain |\n`;
        md += `| **Median Score** | ${domainAnalysis.median.toFixed(4)} | Typical risk level (robust to extreme outliers) |\n`;
        md += `| **Std Deviation** | ${domainAnalysis.stdDev.toFixed(4)} | Spread of scores around the mean |\n`;
        md += `| **MAD** | ${domainAnalysis.mad.toFixed(4)} | Median Absolute Deviation (Robust variability) |\n`;
        md += `| **IQR** | ${domainAnalysis.iqr.toFixed(4)} | Interquartile Range (Middle 50% spread) |\n\n`;

        md += `## 🔍 Methodology Comparison Matrix\n\n`;
        md += `Different statistical methods excel at identifying different types of anomalies. Consensus indicates high-confidence threats.\n\n`;

        const zOutliers = domainAnalysis.outliers.zScore;
        const madOutliers = domainAnalysis.outliers.mad;
        const iqrOutliers = domainAnalysis.outliers.iqr;
        const consensus = this.calculateConsensus(zOutliers, madOutliers, iqrOutliers);

        md += `| Detection Method | Outliers | Confidence Level | Goal |\n`;
        md += `| :--- | :--- | :--- | :--- |\n`;
        md += `| **Z-Score** | ${zOutliers.length} | Medium | Normal Distribution Outliers |\n`;
        md += `| **MAD** | ${madOutliers.length} | High | Robust Anomaly Detection |\n`;
        md += `| **IQR** | ${iqrOutliers.length} | High | Skewed Data Outliers |\n`;
        md += `| **CONSENSUS** | **${consensus.length}** | **CRITICAL** | Multi-Method Agreement |\n\n`;

        if (consensus.length > 0) {
            md += `### 🚨 High-Confidence Anomalies (Consensus Match)\n`;
            md += `| Index | URL | Score | Agreement |\n`;
            md += `| :--- | :--- | :--- | :--- |\n`;
            consensus.forEach(o => {
                md += `| ${o.index} | [View](${crawlResults[o.index].url}) | **${o.score.toFixed(4)}** | ${o.agreement}/3 Methods |\n`;
            });
            md += `\n`;
        }

        md += `## 📂 Detailed Page Analytics\n\n`;
        md += `| Status | URL | Prediction (Avg/Max) | Final Score | Risk Level |\n`;
        md += `| :--- | :--- | :--- | :--- | :--- |\n`;

        crawlResults.forEach(res => {
            const pStats = res.securityStats || { mean: 0, max: 0, score: 0 };
            let status = '🟢';
            let risk = 'Low';
            if (res.killed || pStats.score > 0.8) { status = '🔴'; risk = 'High'; }
            else if (pStats.score > 0.3) { status = '🟡'; risk = 'Medium'; }

            md += `| ${status} | ${res.url} | ${pStats.mean.toFixed(2)} / ${pStats.max.toFixed(2)} | **${pStats.score.toFixed(4)}** | ${risk} |\n`;
        });

        md += `\n## 🏁 Conclusion & Recommendations\n\n`;
        if (stats.healthScore < 50) {
            md += `> [!CAUTION]\n`;
            md += `> **HIGH RISK DOMAIN**: This domain displays widespread malicious behavior. We recommend immediate blacklisting and deep forensic analysis of the identified ${stats.anomalyCount} anomalous endpoints.\n`;
        } else if (stats.healthScore < 85) {
            md += `> [!WARNING]\n`;
            md += `> **MILD RISK DOMAIN**: Several suspicious endpoints were detected. Proceed with caution and monitor for persistent anomalies.\n`;
        } else {
            md += `> [!NOTE]\n`;
            md += `> **SECURE DOMAIN**: All pages appear to follow safe behavioral patterns within statistical tolerance.\n`;
        }

        fs.writeFileSync(outputPath, md);
        console.log(`[REPORTER] Final report (v2.0) generated at: ${outputPath}`);
        return md;
    }

    static computeReportStats(results) {
        let malicious = 0;
        let suspicious = 0;
        results.forEach(r => {
            const score = r.securityStats?.score || 0;
            if (r.killed || score > 0.8) malicious++;
            else if (score > 0.3) suspicious++;
        });

        const benign = results.length - malicious - suspicious;
        const healthScore = Math.max(0, 100 - (malicious * 10) - (suspicious * 3));

        return {
            malicious,
            suspicious,
            benign,
            healthScore,
            anomalyCount: malicious + suspicious
        };
    }

    static renderHealthScore(score) {
        let color = '🟢';
        if (score < 50) color = '🔴';
        else if (score < 85) color = '🟡';
        return `${color} **${score.toFixed(0)}%**`;
    }

    static getCountStatus(count) {
        return count > 0 ? `🔴 **${count}** (Significant)` : `🟢 **0** (Clean)`;
    }

    static calculateConsensus(z, mad, iqr) {
        const counts = new Map();
        const add = (list) => list.forEach(o => counts.set(o.index, (counts.get(o.index) || 0) + 1));
        add(z); add(mad); add(iqr);
        const results = [];
        counts.forEach((v, index) => {
            if (v >= 2) {
                const original = z.find(o => o.index === index) || mad.find(o => o.index === index) || iqr.find(o => o.index === index);
                results.push({ ...original, agreement: v });
            }
        });
        return results;
    }
}
