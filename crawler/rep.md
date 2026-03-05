# Crawl Security Analysis Report

**Target Domain:** localhost
**Total Pages Crawled:** 11
**Timestamp:** 2/23/2026, 6:16:23 PM

## 1. Domain-Level Statistical Summary

| Metric | Value |
| :--- | :--- |
| Mean Page Score | 0.3090 |
| Median Page Score | 0.0002 |
| Std Deviation | 0.4362 |
| MAD (Median Absolute Deviation) | 0.0001 |
| IQR (Interquartile Range) | 0.7599 |

## 2. Methodology Comparison & Outlier Detection

We compared three statistical methods for identifying anomalous page behavior during the crawl:

### Method 1: Z-Score (Standard Deviation)
Identifies scores > 2 standard deviations from the mean. Effective for normally distributed data.
**Outliers Detected:** 0

### Method 2: MAD (Median Absolute Deviation)
A robust measure of variability, less sensitive to extreme outliers than standard deviation.
**Outliers Detected:** 4

### Method 3: IQR (Interquartile Range)
Identifies outliers as values outside the 1.5 * IQR range. Highly robust to skew.
**Outliers Detected:** 0

### Method 4: Method Consensus (Meta-Analysis)
Identifies pages flagged by at least 2 of the above methods. This significantly reduces false positives.
**High-Confidence Anomalies:** 0

## 3. Individual Page Performance

| Page URL | Avg Prob | Max Prob | Final Page Score | Status |
| :--- | :--- | :--- | :--- | :--- |
| http://localhost:8000/index.html | 0.0001 | 0.0002 | **0.0002** | 🟢 BENIGN |
| http://localhost:8000/benign_1.html | 0.0001 | 0.0001 | **0.0001** | 🟢 BENIGN |
| http://localhost:8000/all_malware_chain.html | 0.0001 | 0.0001 | **0.0001** | 🟢 BENIGN |
| http://localhost:8000/malware_cryptominer.html | 0.8334 | 1.0000 | **0.9500** | 🔴 MALICIOUS |
| http://localhost:8000/malware_popup.html | 1.0000 | 1.0000 | **1.0000** | 🔴 MALICIOUS |
| http://localhost:8000/benign_2.html | 0.0001 | 0.0001 | **0.0001** | 🟢 BENIGN |
| http://localhost:8000/malware_resource.html | 0.1889 | 0.9011 | **0.6874** | 🟡 SUSPICIOUS |
| http://localhost:8000/malware_eval.html | 0.0002 | 0.0003 | **0.0003** | 🟢 BENIGN |
| http://localhost:8000/malware_timing.html | 0.2011 | 0.9995 | **0.7600** | 🟡 SUSPICIOUS |
| http://localhost:8000/benign_3.html | 0.0001 | 0.0001 | **0.0001** | 🟢 BENIGN |
| http://localhost:8000/malware_dom.html | 0.0002 | 0.0002 | **0.0002** | 🟢 BENIGN |

## 4. Conclusion

> [!WARNING]
> Aggregated analysis identified **4 unique anomalous pages** across the domain. Combined statistical evidence suggests further manual inspection is required for the flagged URLs.
