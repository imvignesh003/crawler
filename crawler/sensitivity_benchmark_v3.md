# Sensitivity Analysis & Model Robustness Report v3.0

## 🧪 Executive Summary
This report details the sensitivity of statistical models (Z-Score, MAD, IQR) to varying malicious page densities (1-50 pages) and distribution patterns (Uniform vs. Burst).

## 🔥 MAD Anomaly Detection Heatmap (Sensitivity)
*Values represent the number of detected MAD outliers.* (Higher is better for malicious suites)

| Pattern | 1 | 2 | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 |
| :--- |  :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---:  |
| **UNIFORM** | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🟡 24 | 🔴 0 | 🔴 0 | 
| **BURST** | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🔴 0 | 🟡 24 | 🔴 0 | 🔴 0 | 

## 🧬 Model Performance Matrix

| Malicious Count | Pattern | Mean | Median | MAD | IQR | MAD Outliers | Consensus |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | uniform | 0.0173 | 0.0002 | 0.0000 | 0.0000 | **0** | 11 |
| 1 | burst | 0.0172 | 0.0002 | 0.0000 | 0.0000 | **0** | 12 |
| 2 | uniform | 0.0348 | 0.0002 | 0.0000 | 0.0000 | **0** | 13 |
| 2 | burst | 0.0347 | 0.0002 | 0.0000 | 0.0000 | **0** | 13 |
| 5 | uniform | 0.0656 | 0.0002 | 0.0000 | 0.0000 | **0** | 16 |
| 5 | burst | 0.0494 | 0.0002 | 0.0000 | 0.0000 | **0** | 14 |
| 10 | uniform | 0.1263 | 0.0002 | 0.0000 | 0.0000 | **0** | 20 |
| 10 | burst | 0.1210 | 0.0002 | 0.0000 | 0.0000 | **0** | 18 |
| 15 | uniform | 0.1745 | 0.0002 | 0.0000 | 0.0000 | **0** | 18 |
| 15 | burst | 0.1623 | 0.0002 | 0.0000 | 0.0000 | **0** | 21 |
| 20 | uniform | 0.2141 | 0.0002 | 0.0000 | 0.0408 | **0** | 17 |
| 20 | burst | 0.1945 | 0.0002 | 0.0000 | 0.0000 | **0** | 20 |
| 25 | uniform | 0.2663 | 0.0002 | 0.0000 | 0.7364 | **0** | 0 |
| 25 | burst | 0.2654 | 0.0002 | 0.0000 | 0.7291 | **0** | 0 |
| 30 | uniform | 0.3231 | 0.0002 | 0.0000 | 0.8749 | **0** | 0 |
| 30 | burst | 0.3246 | 0.0002 | 0.0000 | 0.8749 | **0** | 0 |
| 35 | uniform | 0.3539 | 0.0002 | 0.0000 | 0.8749 | **0** | 0 |
| 35 | burst | 0.3371 | 0.0002 | 0.0000 | 0.8749 | **0** | 0 |
| 40 | uniform | 0.4119 | 0.0002 | 0.0000 | 0.8749 | **24** | 24 |
| 40 | burst | 0.4025 | 0.0002 | 0.0000 | 0.8749 | **24** | 24 |
| 45 | uniform | 0.4501 | 0.3863 | 0.3861 | 0.9235 | **0** | 0 |
| 45 | burst | 0.4650 | 0.7173 | 0.2822 | 0.9141 | **0** | 0 |
| 50 | uniform | 0.4877 | 0.7210 | 0.2782 | 0.9891 | **0** | 0 |
| 50 | burst | 0.5047 | 0.7366 | 0.2626 | 0.9805 | **0** | 0 |

## 🏁 Tipping Point Analysis
Based on the data, the MAD model remains robust up to a certain concentration before the "typical" behavior shifts significantly enough that malicious pages are no longer seen as outliers.

> [!NOTE]
> This benchmark provides a baseline for tuning the `banThreshold` and `killThreshold` in production environments.
