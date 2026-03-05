# Security Analysis Report v2.0

## 📊 Executive Summary

| Attribute | Details |
| :--- | :--- |
| **Target Domain** | `localhost` |
| **Domain Health Score** | 🔴 **30%** |
| **Total Pages Crawled** | 10 |
| **Anomalous Pages Identified** | 🔴 **7** (Significant) |
| **Report Generation Time** | 2/25/2026, 10:21:37 AM |

## 🧬 Domain-Level Statistical DNA

This section details the statistical distribution of security scores across the domain. High variance or MAD indicates a diverse threat profile.

| Metric | Value | Description |
| :--- | :--- | :--- |
| **Mean Score** | 0.6752 | Average risk level of the domain |
| **Median Score** | 0.9553 | Typical risk level (robust to extreme outliers) |
| **Std Deviation** | 0.4679 | Spread of scores around the mean |
| **MAD** | 0.0445 | Median Absolute Deviation (Robust variability) |
| **IQR** | 0.9967 | Interquartile Range (Middle 50% spread) |

## 🔍 Methodology Comparison Matrix

Different statistical methods excel at identifying different types of anomalies. Consensus indicates high-confidence threats.

| Detection Method | Outliers | Confidence Level | Goal |
| :--- | :--- | :--- | :--- |
| **Z-Score** | 0 | Medium | Normal Distribution Outliers |
| **MAD** | 3 | High | Robust Anomaly Detection |
| **IQR** | 0 | High | Skewed Data Outliers |
| **CONSENSUS** | **0** | **CRITICAL** | Multi-Method Agreement |

## 📂 Detailed Page Analytics

| Status | URL | Prediction (Avg/Max) | Final Score | Risk Level |
| :--- | :--- | :--- | :--- | :--- |
| 🔴 | http://localhost:8000/malicious_suite/page_0.html | 0.78 / 0.88 | **0.8459** | High |
| 🟢 | http://localhost:8000/malicious_suite/page_1.html | 0.00 / 0.00 | **0.0014** | Low |
| 🔴 | http://localhost:8000/malicious_suite/page_2.html | 1.00 / 1.00 | **0.9998** | High |
| 🟢 | http://localhost:8000/malicious_suite/page_3.html | 0.00 / 0.00 | **0.0001** | Low |
| 🔴 | http://localhost:8000/malicious_suite/page_4.html | 0.99 / 1.00 | **0.9966** | High |
| 🟢 | http://localhost:8000/malicious_suite/page_5.html | 0.00 / 0.00 | **0.0001** | Low |
| 🔴 | http://localhost:8000/malicious_suite/page_6.html | 1.00 / 1.00 | **0.9997** | High |
| 🔴 | http://localhost:8000/malicious_suite/page_7.html | 0.89 / 1.00 | **0.9671** | High |
| 🔴 | http://localhost:8000/malicious_suite/page_8.html | 0.99 / 1.00 | **0.9981** | High |
| 🔴 | http://localhost:8000/malicious_suite/page_9.html | 0.83 / 0.99 | **0.9435** | High |

## 🏁 Conclusion & Recommendations

> [!CAUTION]
> **HIGH RISK DOMAIN**: This domain displays widespread malicious behavior. We recommend immediate blacklisting and deep forensic analysis of the identified 7 anomalous endpoints.
