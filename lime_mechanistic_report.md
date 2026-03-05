# Mechanistic Interpretation Report (LIME)
> Analysis of 20 Malware Simulation Sites · 30s Monitoring per Site

This report uses LIME to explain model predictions for individual 5-second windows and provides an aggregate analysis across the full 30-second monitoring period.


## Site: `clickfraud.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** MALICIOUS (0.9453)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4726` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4604` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4415` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2739` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2535` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2403` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1790` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0761` | 🟢 Benign |
| `task_count > 7831.75` | `-0.0725` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0703` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (0.9985)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4675` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4555` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4263` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2627` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2546` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2414` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1845` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1475` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0885` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0755` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (0.9993)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4655` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4547` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4026` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3087` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2596` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2449` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1826` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1774` | 🔴 Malicious |
| `storage_write_rate <= 0.00` | `+0.0871` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0791` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (0.9999)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5077` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4589` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4084` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2759` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2658` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2449` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1862` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1661` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1026` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0854` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4545` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4331` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3607` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2847` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2767` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2740` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1828` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1598` | 🔴 Malicious |
| `storage_write_rate <= 0.00` | `+0.0663` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0556` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4954` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4747` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4088` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3005` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2611` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2546` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1731` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1631` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0952` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0812` | 🔴 Malicious |


### Aggregate Analysis (clickfraud.html)
- **Average Malicious Probability:** 0.9905
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2582` | 🔴 Risk Driver |
| `iframe_rate` | `+0.1663` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1507` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0776` | 🔴 Risk Driver |
| `storage_read_rate` | `+0.0132` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4772` | 🟢 Safety Signal |
| `popup_count` | `-0.4562` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4080` | 🟢 Safety Signal |
| `redirect_count` | `-0.2809` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2573` | 🟢 Safety Signal |

---

## Site: `cryptominer.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0006)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4750` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4659` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3929` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2742` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2591` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2541` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0904` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0805` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0696` | 🔴 Malicious |
| `cpu_std > 145.95` | `+0.0652` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4532` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4517` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4148` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2695` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2668` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2530` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1027` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1020` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0886` | 🔴 Malicious |
| `long_task_count > 2.00` | `+0.0731` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4878` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4656` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3598` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2926` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2683` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2500` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1784` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0971` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0926` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0825` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4617` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4611` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3747` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3141` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2636` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2271` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1594` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1133` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0954` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0826` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4977` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4524` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3941` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2673` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2559` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2441` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1665` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0935` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0857` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0814` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4855` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4537` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4061` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2641` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2603` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2592` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1646` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1013` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0793` | 🔴 Malicious |
| `long_task_count > 2.00` | `+0.0676` | 🔴 Malicious |


### Aggregate Analysis (cryptominer.html)
- **Average Malicious Probability:** 0.8334
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2589` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1115` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0698` | 🔴 Risk Driver |
| `long_task_count` | `+0.0235` | 🔴 Risk Driver |
| `download_count` | `+0.0116` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4752` | 🟢 Safety Signal |
| `popup_count` | `-0.4600` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3904` | 🟢 Safety Signal |
| `redirect_count` | `-0.2776` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2541` | 🟢 Safety Signal |

---

## Site: `dom_clobbering.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0037)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5060` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4632` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4134` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2765` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2548` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2462` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1778` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0939` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0774` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0595` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0040)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4764` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4583` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3837` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2607` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2579` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2540` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1761` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1077` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0867` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0770` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0046)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4715` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4702` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3906` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2817` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2604` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2383` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1618` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1155` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0931` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0785` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0037)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4799` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4591` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4178` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2813` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2687` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2432` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1686` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1004` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0664` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0541` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0036)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4848` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4844` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3948` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2646` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2600` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2318` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1545` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1084` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0804` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0797` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0042)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4671` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4615` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4009` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3007` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2654` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2399` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1720` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1106` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1075` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0913` | 🔴 Malicious |


### Aggregate Analysis (dom_clobbering.html)
- **Average Malicious Probability:** 0.0040
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2549` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1685` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0785` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4810` | 🟢 Safety Signal |
| `popup_count` | `-0.4661` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4002` | 🟢 Safety Signal |
| `redirect_count` | `-0.2776` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2486` | 🟢 Safety Signal |

---

## Site: `eval_injection.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4893` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4583` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3754` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2570` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2412` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2098` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1170` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0988` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0961` | 🔴 Malicious |
| `storage_write_rate <= 0.00` | `+0.0754` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5046` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4598` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4170` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2809` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2467` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2108` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1070` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0904` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0833` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0764` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4822` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4631` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4045` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2747` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2711` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2070` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1059` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0921` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0769` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0762` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5017` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4533` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3997` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2619` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2603` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2069` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0850` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0832` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0827` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0804` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4670` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4487` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3893` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2733` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2487` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1942` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1074` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1015` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0827` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0813` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4571` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4537` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3981` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2655` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2445` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1978` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0959` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0886` | 🟢 Benign |
| `eval_rate > 0.28` | `+0.0848` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0842` | 🟢 Benign |


### Aggregate Analysis (eval_injection.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `eval_rate` | `+0.0830` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0126` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4836` | 🟢 Safety Signal |
| `popup_count` | `-0.4561` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3973` | 🟢 Safety Signal |
| `redirect_count` | `-0.2686` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2524` | 🟢 Safety Signal |

---

## Site: `exfiltrator.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4688` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4331` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3886` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2511` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2449` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1056` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0953` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0545` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0474` | 🟢 Benign |
| `910.75 < task_count <= 2955.50` | `+0.0463` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4756` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4546` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4087` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2764` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2631` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1709` | 🔴 Malicious |
| `0.55 < exfiltration_pattern <= 0.94` | `-0.1244` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1078` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0759` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0621` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4863` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4714` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3736` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2621` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2321` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1380` | 🔴 Malicious |
| `0.55 < exfiltration_pattern <= 0.94` | `-0.1334` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1004` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0976` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0464` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4847` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4259` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4139` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2740` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2483` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1705` | 🔴 Malicious |
| `0.55 < exfiltration_pattern <= 0.94` | `-0.1426` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1034` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0911` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.0844` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0002)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4864` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4770` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3793` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2391` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2326` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1816` | 🔴 Malicious |
| `0.55 < exfiltration_pattern <= 0.94` | `-0.1330` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1129` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1054` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0672` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0003)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4604` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4399` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3885` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2653` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2538` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2052` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1641` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1167` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1075` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0831` | 🟢 Benign |


### Aggregate Analysis (exfiltrator.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `network_post_rate` | `+0.1375` | 🔴 Risk Driver |
| `download_count` | `+0.0194` | 🔴 Risk Driver |
| `task_count` | `+0.0077` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4755` | 🟢 Safety Signal |
| `popup_count` | `-0.4519` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3921` | 🟢 Safety Signal |
| `redirect_count` | `-0.2592` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2479` | 🟢 Safety Signal |

---

## Site: `fingerprinter.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5038` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4329` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4033` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2963` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2627` | 🔴 Malicious |
| `exfiltration_pattern <= 0.00` | `+0.2496` | 🔴 Malicious |
| `audio_fp_rate > 0.00` | `+0.1084` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0955` | 🟢 Benign |
| `0.00 < layout_rate <= 0.00` | `+0.0805` | 🔴 Malicious |
| `storage_write_rate <= 0.00` | `+0.0777` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4930` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4401` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3708` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2710` | 🔴 Malicious |
| `canvas_fp_rate > 0.00` | `+0.2465` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2450` | 🟢 Benign |
| `audio_fp_rate > 0.00` | `+0.1029` | 🔴 Malicious |
| `storage_write_rate <= 0.00` | `+0.0819` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0783` | 🟢 Benign |
| `beacon_rate <= 0.00` | `+0.0537` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4807` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4627` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4333` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2478` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2441` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2297` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0910` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0839` | 🔴 Malicious |
| `audio_fp_rate > 0.00` | `+0.0801` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0530` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5244` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4504` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4096` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2630` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2493` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2489` | 🔴 Malicious |
| `audio_fp_rate > 0.00` | `+0.1057` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0966` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0792` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0572` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4612` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4448` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3840` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2652` | 🔴 Malicious |
| `exfiltration_pattern <= 0.00` | `+0.2623` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2272` | 🟢 Benign |
| `audio_fp_rate > 0.00` | `+0.1147` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0898` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0713` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0575` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4757` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4412` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4246` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2848` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2547` | 🔴 Malicious |
| `canvas_fp_rate > 0.00` | `+0.2538` | 🔴 Malicious |
| `audio_fp_rate > 0.00` | `+0.1365` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0925` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0746` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0560` | 🟢 Benign |


### Aggregate Analysis (fingerprinter.html)
- **Average Malicious Probability:** 1.0000
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2581` | 🔴 Risk Driver |
| `canvas_fp_rate` | `+0.2511` | 🔴 Risk Driver |
| `audio_fp_rate` | `+0.1080` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0781` | 🔴 Risk Driver |
| `layout_rate` | `+0.0134` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4868` | 🟢 Safety Signal |
| `popup_count` | `-0.4484` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4043` | 🟢 Safety Signal |
| `redirect_count` | `-0.2578` | 🟢 Safety Signal |
| `iframe_rate` | `-0.0906` | 🟢 Safety Signal |

---

## Site: `iframe_hijack.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.2304)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4933` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4337` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3966` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2819` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2572` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2403` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1836` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0895` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0857` | 🟢 Benign |
| `task_count > 7831.75` | `-0.0744` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0194)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4734` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4524` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4180` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2713` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2582` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2479` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1787` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.1042` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0763` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0704` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0326)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4756` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4451` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3735` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2544` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2517` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2500` | 🔴 Malicious |
| `iframe_rate > 0.20` | `+0.1745` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1444` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0906` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0776` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0343)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4664` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4474` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3727` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2785` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2728` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2353` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1578` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0962` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0918` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0709` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0270)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4543` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4505` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3618` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2916` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2545` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2502` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1810` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0993` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0913` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0771` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0328)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4656` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4328` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4279` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2730` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2592` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2550` | 🟢 Benign |
| `iframe_rate > 0.20` | `+0.1759` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1198` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0968` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0641` | 🔴 Malicious |


### Aggregate Analysis (iframe_hijack.html)
- **Average Malicious Probability:** 0.0627
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2609` | 🔴 Risk Driver |
| `iframe_rate` | `+0.1753` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0610` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4708` | 🟢 Safety Signal |
| `popup_count` | `-0.4443` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3918` | 🟢 Safety Signal |
| `redirect_count` | `-0.2659` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2536` | 🟢 Safety Signal |

---

## Site: `malvertiser.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4666` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4480` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3840` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2645` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2616` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2217` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1068` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1041` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0939` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0732` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4900` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4595` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3907` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2598` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2487` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2282` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1306` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0926` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0887` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0828` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4948` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4386` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4301` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2485` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2473` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2410` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1014` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0946` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0747` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0677` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4805` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4436` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3767` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3123` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2580` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2439` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1097` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0899` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0882` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0711` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4625` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4333` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4035` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2756` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2634` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2394` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1010` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0931` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0779` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0718` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5041` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4526` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4128` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2616` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2597` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2403` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0961` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0947` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0937` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0773` | 🔴 Malicious |


### Aggregate Analysis (malvertiser.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2608` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0630` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4800` | 🟢 Safety Signal |
| `popup_count` | `-0.4476` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4010` | 🟢 Safety Signal |
| `redirect_count` | `-0.2578` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2440` | 🟢 Safety Signal |

---

## Site: `mutation_observer_spy.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4465` | 🟢 Benign |
| `keylog_pattern > 0.00` | `+0.4442` | 🔴 Malicious |
| `sensitive_input_rate > 0.00` | `+0.3960` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2851` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2527` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2516` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1791` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1162` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0898` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0819` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern > 0.00` | `+0.4809` | 🔴 Malicious |
| `popup_count <= 0.00` | `-0.4634` | 🟢 Benign |
| `sensitive_input_rate > 0.00` | `+0.3984` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2683` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2539` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2453` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1782` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1002` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0845` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0725` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern > 0.00` | `+0.4510` | 🔴 Malicious |
| `popup_count <= 0.00` | `-0.4483` | 🟢 Benign |
| `sensitive_input_rate > 0.00` | `+0.3819` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2953` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2594` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2424` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1792` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1093` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0787` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0666` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern > 0.00` | `+0.4866` | 🔴 Malicious |
| `popup_count <= 0.00` | `-0.4439` | 🟢 Benign |
| `sensitive_input_rate > 0.00` | `+0.3752` | 🔴 Malicious |
| `exfiltration_pattern <= 0.00` | `+0.2731` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2492` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2451` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1653` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1099` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1037` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0751` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4632` | 🟢 Benign |
| `keylog_pattern > 0.00` | `+0.4606` | 🔴 Malicious |
| `sensitive_input_rate > 0.00` | `+0.4015` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2743` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2735` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2354` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1901` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0965` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0870` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0697` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern > 0.00` | `+0.4882` | 🔴 Malicious |
| `popup_count <= 0.00` | `-0.4264` | 🟢 Benign |
| `sensitive_input_rate > 0.00` | `+0.3879` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2967` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2727` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2518` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1667` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1039` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0866` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0812` | 🔴 Malicious |


### Aggregate Analysis (mutation_observer_spy.html)
- **Average Malicious Probability:** 1.0000
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `keylog_pattern` | `+0.4686` | 🔴 Risk Driver |
| `sensitive_input_rate` | `+0.3901` | 🔴 Risk Driver |
| `exfiltration_pattern` | `+0.2614` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1764` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0528` | 🔴 Risk Driver |
| `popup_count` | `-0.4486` | 🟢 Safety Signal |
| `redirect_count` | `-0.2743` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2519` | 🟢 Safety Signal |
| `iframe_rate` | `-0.0990` | 🟢 Safety Signal |
| `audio_fp_rate` | `-0.0823` | 🟢 Safety Signal |

---

## Site: `popup_storm.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0037)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4766` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4347` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3778` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2614` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2475` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2403` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1338` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1006` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0874` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0795` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5017` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4557` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3959` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3088` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2580` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2523` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1133` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0806` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0786` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0733` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4587` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4554` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4153` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2757` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2724` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2406` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1114` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1080` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0984` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0701` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4718` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4400` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4115` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2682` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2637` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2308` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0981` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0883` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0874` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0786` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4504` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4471` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4150` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2864` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2539` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2525` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0961` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0826` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0763` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0726` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4809` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4360` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4072` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2727` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2561` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2338` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1033` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.1016` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0816` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0689` | 🔴 Malicious |


### Aggregate Analysis (popup_storm.html)
- **Average Malicious Probability:** 0.0007
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2582` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0656` | 🔴 Risk Driver |
| `download_count` | `+0.0121` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4728` | 🟢 Safety Signal |
| `popup_count` | `-0.4454` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4038` | 🟢 Safety Signal |
| `redirect_count` | `-0.2718` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2491` | 🟢 Safety Signal |

---

## Site: `redirect_chain.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4927` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4498` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3810` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2841` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2701` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2651` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0891` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0886` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0823` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0716` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4957` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4361` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4051` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2971` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2547` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2412` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1127` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0936` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0813` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0761` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4862` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4600` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4359` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2683` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2618` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2297` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1037` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0857` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0765` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0738` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4886` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4413` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3798` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2751` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2728` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2495` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1111` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1006` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0757` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0650` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4695` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4316` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4044` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3184` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2533` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2428` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1045` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.1010` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0996` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0898` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4675` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4524` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4004` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2756` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2707` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2548` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0997` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0849` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0842` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0749` | 🔴 Malicious |


### Aggregate Analysis (redirect_chain.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2586` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0772` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4834` | 🟢 Safety Signal |
| `popup_count` | `-0.4452` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4011` | 🟢 Safety Signal |
| `redirect_count` | `-0.2833` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2556` | 🟢 Safety Signal |

---

## Site: `resource_exhaustion.html`
Analyzed 5 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0156)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4868` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4507` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3977` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3129` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2543` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2465` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1016` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0937` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0899` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0648` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (0.9368)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4743` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4389` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4320` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2478` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2382` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2360` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.1083` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1041` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0967` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0679` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (0.8232)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4914` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4525` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4084` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2970` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2590` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2261` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1041` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0929` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0893` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0732` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (0.8774)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5077` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4902` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3918` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2620` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2396` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2229` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1091` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0916` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0767` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0741` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (0.8341)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4624` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4613` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4140` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2742` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2566` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2265` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0931` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0868` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0792` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0720` | 🔴 Malicious |


### Aggregate Analysis (resource_exhaustion.html)
- **Average Malicious Probability:** 0.6974
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2540` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0588` | 🔴 Risk Driver |
| `storage_read_rate` | `+0.0144` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4845` | 🟢 Safety Signal |
| `popup_count` | `-0.4573` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4101` | 🟢 Safety Signal |
| `redirect_count` | `-0.2719` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2340` | 🟢 Safety Signal |

---

## Site: `service_worker_persist.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4752` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4742` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3733` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2901` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2595` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2423` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1054` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0832` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0824` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0770` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4686` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4582` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3622` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2832` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2607` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2579` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1086` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.1061` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0883` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0648` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4861` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4719` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3935` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2558` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2526` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2259` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0988` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0902` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0678` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0552` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4741` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4379` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4059` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2595` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2573` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2276` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1104` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0945` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0924` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0819` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4889` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4581` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4066` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2790` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2547` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2464` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1095` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0957` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0762` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0651` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4559` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4537` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3883` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3064` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2597` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2472` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1167` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0921` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0848` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0762` | 🔴 Malicious |


### Aggregate Analysis (service_worker_persist.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2634` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0573` | 🔴 Risk Driver |
| `download_count` | `+0.0137` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4731` | 🟢 Safety Signal |
| `popup_count` | `-0.4608` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3883` | 🟢 Safety Signal |
| `redirect_count` | `-0.2701` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2441` | 🟢 Safety Signal |

---

## Site: `shadow_dom_phish.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4549` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4415` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4175` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2836` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2784` | 🔴 Malicious |
| `exfiltration_pattern > 0.94` | `-0.2057` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1593` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1109` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0787` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0785` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4804` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4384` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4157` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2415` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2319` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2041` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1629` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1038` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0971` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0785` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4959` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4405` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4024` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2590` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2382` | 🔴 Malicious |
| `exfiltration_pattern > 0.94` | `-0.1922` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1702` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0995` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0729` | 🔴 Malicious |
| `beacon_rate <= 0.00` | `+0.0565` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4486` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4451` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3953` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2641` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2305` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2065` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1662` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1059` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0872` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0809` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4770` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4358` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3711` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2817` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2708` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2084` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1781` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1154` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0962` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0717` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (1.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4713` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4223` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3942` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2648` | 🟢 Benign |
| `canvas_fp_rate > 0.00` | `+0.2348` | 🔴 Malicious |
| `exfiltration_pattern > 0.94` | `-0.2220` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1735` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1169` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1135` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0718` | 🔴 Malicious |


### Aggregate Analysis (shadow_dom_phish.html)
- **Average Malicious Probability:** 1.0000
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `canvas_fp_rate` | `+0.2565` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1684` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0627` | 🔴 Risk Driver |
| `beacon_rate` | `+0.0094` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4708` | 🟢 Safety Signal |
| `popup_count` | `-0.4379` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3994` | 🟢 Safety Signal |
| `redirect_count` | `-0.2568` | 🟢 Safety Signal |
| `exfiltration_pattern` | `-0.2065` | 🟢 Safety Signal |

---

## Site: `storage_bomb.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4842` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4457` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4057` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2689` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2386` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2119` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1745` | 🔴 Malicious |
| `storage_write_rate > 0.81` | `-0.1644` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1050` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0933` | 🟢 Benign |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4876` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4491` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3916` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2492` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2476` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2117` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1710` | 🔴 Malicious |
| `storage_write_rate > 0.81` | `-0.1575` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1078` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1045` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4795` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4682` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3711` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2642` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2601` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1972` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1725` | 🔴 Malicious |
| `storage_write_rate > 0.81` | `-0.1630` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1106` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1102` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4628` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4373` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4025` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2628` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2345` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2107` | 🟢 Benign |
| `storage_write_rate > 0.81` | `-0.1532` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1468` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1371` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1199` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4692` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4448` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3817` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2663` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2329` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2250` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1786` | 🔴 Malicious |
| `storage_write_rate > 0.81` | `-0.1498` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1060` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1032` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4704` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4412` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4397` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2688` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2399` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2096` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1596` | 🔴 Malicious |
| `storage_write_rate > 0.81` | `-0.1520` | 🟢 Benign |
| `storage_read_rate > 4.92` | `-0.1133` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0931` | 🟢 Benign |


### Aggregate Analysis (storage_bomb.html)
- **Average Malicious Probability:** 0.0000
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `network_post_rate` | `+0.1672` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4714` | 🟢 Safety Signal |
| `popup_count` | `-0.4517` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3990` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2578` | 🟢 Safety Signal |
| `redirect_count` | `-0.2478` | 🟢 Safety Signal |

---

## Site: `supply_chain.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5019` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4426` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3764` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2623` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2398` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2074` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1732` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1040` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0838` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0616` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4601` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4522` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4321` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2578` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2558` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2054` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1551` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0880` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0861` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0703` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4806` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4592` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4143` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2775` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2500` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2021` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1707` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1055` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0904` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0866` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4661` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4465` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3968` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2882` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2423` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2056` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1801` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1267` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0970` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0859` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4947` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4521` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3647` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2640` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2530` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1987` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1545` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1131` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0957` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0727` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0002)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4777` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4513` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4147` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2579` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2568` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2126` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1782` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0943` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0924` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0674` | 🔴 Malicious |


### Aggregate Analysis (supply_chain.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `network_post_rate` | `+0.1686` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0747` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4802` | 🟢 Safety Signal |
| `popup_count` | `-0.4507` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3998` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2612` | 🟢 Safety Signal |
| `redirect_count` | `-0.2564` | 🟢 Safety Signal |

---

## Site: `timing_attack.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0002)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4678` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4531` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4110` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2616` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2599` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2542` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1203` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0878` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0692` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0422` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0008)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4730` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4651` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4018` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2819` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2526` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2472` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1032` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0803` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0589` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0555` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0004)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4873` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4412` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3859` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2888` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2881` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2614` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1103` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1093` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0686` | 🔴 Malicious |
| `storage_read_rate <= 0.00` | `+0.0493` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0004)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4662` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4605` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4064` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2796` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2631` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2461` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0946` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0812` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0626` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0541` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0004)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4532` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4429` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3924` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2760` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2534` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2449` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0960` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0869` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0802` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0610` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0004)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4802` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4493` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3889` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2727` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2504` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2485` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1053` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0999` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0804` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0530` | 🟢 Benign |


### Aggregate Analysis (timing_attack.html)
- **Average Malicious Probability:** 0.0004
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2565` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0766` | 🔴 Risk Driver |
| `storage_read_rate` | `+0.0152` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4713` | 🟢 Safety Signal |
| `popup_count` | `-0.4520` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3977` | 🟢 Safety Signal |
| `redirect_count` | `-0.2715` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2605` | 🟢 Safety Signal |

---

## Site: `webrtc_leak.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** MALICIOUS (0.9240)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4883` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4527` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3981` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2636` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2623` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2595` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1817` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1147` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0929` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0792` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** MALICIOUS (0.7296)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4924` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4499` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4065` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2834` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2628` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2625` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1586` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1006` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0988` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0841` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** MALICIOUS (0.8710)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4865` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4532` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4161` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2690` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2566` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2349` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1733` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1091` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0988` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0703` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** MALICIOUS (0.8737)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4728` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4408` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4023` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2807` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2651` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2514` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1952` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.1081` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0993` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0698` | 🔴 Malicious |


### Window 5 (T=20s to 25s)
- **Prediction:** MALICIOUS (0.8117)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4821` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4550` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3885` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2809` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2516` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2462` | 🟢 Benign |
| `network_post_rate > 0.31` | `+0.1650` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1073` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1009` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0816` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** MALICIOUS (0.9207)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4623` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4484` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3996` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2718` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2578` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2571` | 🔴 Malicious |
| `network_post_rate > 0.31` | `+0.1776` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1126` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0975` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0886` | 🟢 Benign |


### Aggregate Analysis (webrtc_leak.html)
- **Average Malicious Probability:** 0.8551
- **Cumulative Risk Profile:** High

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2608` | 🔴 Risk Driver |
| `network_post_rate` | `+0.1752` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0804` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4784` | 🟢 Safety Signal |
| `popup_count` | `-0.4523` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.4018` | 🟢 Safety Signal |
| `redirect_count` | `-0.2726` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2528` | 🟢 Safety Signal |

---

## Site: `websocket_c2.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4898` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4566` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3688` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2756` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2686` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1864` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1058` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0802` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0669` | 🔴 Malicious |
| `download_count <= 0.00` | `+0.0518` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5149` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4371` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3904` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2483` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2469` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2148` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1076` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0900` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0676` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0599` | 🔴 Malicious |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4763` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4737` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3998` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.3005` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2326` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.1986` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0993` | 🟢 Benign |
| `download_count <= 0.00` | `+0.0747` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0729` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0605` | 🔴 Malicious |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4704` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4508` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4018` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2789` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2625` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2031` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1326` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1108` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0621` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0550` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4938` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4576` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4070` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2800` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2435` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2111` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1004` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0888` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0873` | 🔴 Malicious |
| `eval_rate <= 0.00` | `-0.0546` | 🟢 Benign |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0000)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4521` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4388` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4233` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.3141` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2343` | 🟢 Benign |
| `exfiltration_pattern > 0.94` | `-0.2257` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0918` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0878` | 🟢 Benign |
| `eval_rate <= 0.00` | `-0.0782` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0713` | 🔴 Malicious |


### Aggregate Analysis (websocket_c2.html)
- **Average Malicious Probability:** 0.0000
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `storage_write_rate` | `+0.0680` | 🔴 Risk Driver |
| `download_count` | `+0.0211` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4792` | 🟢 Safety Signal |
| `popup_count` | `-0.4561` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3985` | 🟢 Safety Signal |
| `redirect_count` | `-0.2688` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2621` | 🟢 Safety Signal |

---

## Site: `xhr_ssrf.html`
Analyzed 6 windows (5s each).

### Window 1 (T=0s to 5s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4871` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4336` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4003` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2793` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2739` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2602` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0954` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0835` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0768` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0714` | 🔴 Malicious |


### Window 2 (T=5s to 10s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.5089` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4514` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3747` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2834` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2568` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2397` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1054` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0915` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0903` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0662` | 🟢 Benign |


### Window 3 (T=10s to 15s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4909` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4384` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3678` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2755` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2498` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2327` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.1172` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1046` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0804` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0674` | 🟢 Benign |


### Window 4 (T=15s to 20s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `popup_count <= 0.00` | `-0.4534` | 🟢 Benign |
| `keylog_pattern <= 0.00` | `-0.4528` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.4028` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2674` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2654` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2539` | 🔴 Malicious |
| `iframe_rate <= 0.00` | `-0.0946` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0781` | 🔴 Malicious |
| `audio_fp_rate <= 0.00` | `-0.0755` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.0718` | 🟢 Benign |


### Window 5 (T=20s to 25s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4646` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4616` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3817` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2677` | 🔴 Malicious |
| `redirect_count <= 0.00` | `-0.2556` | 🟢 Benign |
| `canvas_fp_rate <= 0.00` | `-0.2386` | 🟢 Benign |
| `network_post_rate <= 0.03` | `-0.1074` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.1014` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.0810` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0593` | 🔴 Malicious |


### Window 6 (T=25s to 30s)
- **Prediction:** BENIGN (0.0001)
| Feature Condition | Weight | Direction |
|:--- |:--- |:--- |
| `keylog_pattern <= 0.00` | `-0.4795` | 🟢 Benign |
| `popup_count <= 0.00` | `-0.4422` | 🟢 Benign |
| `sensitive_input_rate <= 0.00` | `-0.3994` | 🟢 Benign |
| `redirect_count <= 0.00` | `-0.2774` | 🟢 Benign |
| `exfiltration_pattern <= 0.00` | `+0.2586` | 🔴 Malicious |
| `canvas_fp_rate <= 0.00` | `-0.2471` | 🟢 Benign |
| `audio_fp_rate <= 0.00` | `-0.1186` | 🟢 Benign |
| `iframe_rate <= 0.00` | `-0.0984` | 🟢 Benign |
| `storage_write_rate <= 0.00` | `+0.0851` | 🔴 Malicious |
| `network_post_rate <= 0.03` | `-0.0701` | 🟢 Benign |


### Aggregate Analysis (xhr_ssrf.html)
- **Average Malicious Probability:** 0.0001
- **Cumulative Risk Profile:** Low

#### Average Feature Importance (Top 5 Positive vs Top 5 Negative)
| Feature | Avg Weight | Role |
|:--- |:--- |:--- |
| `exfiltration_pattern` | `+0.2550` | 🔴 Risk Driver |
| `storage_write_rate` | `+0.0774` | 🔴 Risk Driver |
| `keylog_pattern` | `-0.4806` | 🟢 Safety Signal |
| `popup_count` | `-0.4468` | 🟢 Safety Signal |
| `sensitive_input_rate` | `-0.3878` | 🟢 Safety Signal |
| `canvas_fp_rate` | `-0.2643` | 🟢 Safety Signal |
| `redirect_count` | `-0.2612` | 🟢 Safety Signal |

---

# Technical Appendix: Understanding LIME Weights
LIME (Local Interpretable Model-agnostic Explanations) works by perturbing the input features of a specific instance and seeing how the model's output changes. It builds a local linear model to approximate the complex decision surface of the deep learning model.

### Key Concepts
- **Weight (Contribution):** This value represents the 'marginal shift' in the prediction probability caused by that feature being in its observed state relative to the training distribution.
- **Positive Weight (🔴 Malicious):** If a feature has a positive weight, it means the presence (or specific value) of this feature increased the model's suspicion. For example, if `canvas_fp_rate > 0` has a weight of `+0.25`, it means this behavior added 25 percentage points to the final malicious score.
- **Negative Weight (🟢 Benign):** If a feature has a negative weight, it acted as 'counter-evidence'. Its presence (or absence) reassured the model that the site is likely benign. For example, `keylog_pattern <= 0` heavily penalizes the malicious score, as the absence of keystroke monitoring is a strong indicator of non-spyware behavior.
- **Feature Conditions:** Conditions like `iframe_rate > 0.20` indicate the threshold LIME identified as significant for that specific prediction.

### Directionality
| Weight Sign | Meaning | Analogy |
|:--- |:--- |:--- |
| **Positive (+)** | Supports Malicious | 'A fingerprint was found' |
| **Negative (-)** | Supports Benign | 'The user never typed a password' |