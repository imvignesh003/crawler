#!/usr/bin/env bash

# ─────────────────────────────────────────────────────────────────────────────
# collect-all.sh  —  runs every site through collect-data.js
#
# Expected output:  ./training_data/features.csv
#   • One row per 5-second window (up to 12 per site)
#   • 40 benign sites  × 12 rows = up to 480 benign rows
#   • 25 malicious runs × 12 rows = up to 300 malicious rows
#   • Total: up to 780 labeled rows
#
# Requirements:
#   • node collect-data.js must be working
#   • malware simulations at  ./malware_simulations/<name>.html
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

SCRIPT="node collect-data.js"
PWD_PATH="$(pwd)"
MALWARE_PATH="file://${PWD_PATH}/malware_simulations"

TOTAL_TASKS=0
CURRENT_TASK=0

# ── count a task (call before run block) ──────────────────────────────────────
task() { TOTAL_TASKS=$((TOTAL_TASKS + 1)); }

# ── run one collection ────────────────────────────────────────────────────────
run() {
    CURRENT_TASK=$((CURRENT_TASK + 1))
    PERCENT=$((CURRENT_TASK * 100 / TOTAL_TASKS))
    echo ""
    echo "═══════════════════════════════════════════════════"
    echo "  [${CURRENT_TASK}/${TOTAL_TASKS}] ${PERCENT}%"
    echo "  → $*"
    echo "═══════════════════════════════════════════════════"
    $* || echo "  [WARN] Site failed, continuing..."
}

# ─────────────────────────────────────────────────────────────────────────────
# COUNT PASS  (must mirror the run pass exactly)
# ─────────────────────────────────────────────────────────────────────────────
for _ in {1..40}; do task; done   # benign
for _ in {1..25}; do task; done   # malicious

echo "Total tasks: ${TOTAL_TASKS}"
echo "Expected CSV rows: up to $((TOTAL_TASKS * 12))"
echo ""
echo "Starting collection in ./training_data/features.csv"
echo ""

# ─────────────────────────────────────────────────────────────────────────────
# BENIGN  (40 sites)
# ─────────────────────────────────────────────────────────────────────────────

# General / high-traffic
run $SCRIPT https://www.wikipedia.org                benign  wikipedia
run $SCRIPT https://github.com                       benign  github
run $SCRIPT https://stackoverflow.com                benign  stackoverflow
run $SCRIPT https://www.reddit.com                   benign  reddit
run $SCRIPT https://www.nytimes.com                  benign  nytimes
run $SCRIPT https://www.amazon.com                   benign  amazon
run $SCRIPT https://www.youtube.com                  benign  youtube
run $SCRIPT https://www.linkedin.com                 benign  linkedin
run $SCRIPT https://www.twitter.com                  benign  twitter
run $SCRIPT https://www.medium.com                   benign  medium

# SPAs (heavier JS — important to have in benign set)
run $SCRIPT https://reactjs.org                      benign  reactjs
run $SCRIPT https://www.figma.com                    benign  figma
run $SCRIPT https://codesandbox.io                   benign  codesandbox
run $SCRIPT https://notion.so                        benign  notion
run $SCRIPT https://trello.com                       benign  trello

# E-commerce
run $SCRIPT https://www.ebay.com                     benign  ebay
run $SCRIPT https://www.etsy.com                     benign  etsy
run $SCRIPT https://www.walmart.com                  benign  walmart

# News / media
run $SCRIPT https://www.bbc.com                      benign  bbc
run $SCRIPT https://www.cnn.com                      benign  cnn
run $SCRIPT https://www.theguardian.com              benign  guardian

# Tech blogs
run $SCRIPT https://www.techcrunch.com               benign  techcrunch
run $SCRIPT https://www.wired.com                    benign  wired
run $SCRIPT https://www.theverge.com                 benign  theverge

# Docs / APIs (minimal JS — good contrast)
run $SCRIPT https://docs.python.org                  benign  python_docs
run $SCRIPT https://developer.mozilla.org            benign  mdn
run $SCRIPT https://nodejs.org                       benign  nodejs

# Very minimal pages
run $SCRIPT https://example.com                      benign  example
run $SCRIPT https://httpbin.org                      benign  httpbin
run $SCRIPT https://jsonplaceholder.typicode.com     benign  jsonapi

# Big brands
run $SCRIPT https://www.apple.com                    benign  apple
run $SCRIPT https://www.microsoft.com                benign  microsoft
run $SCRIPT https://www.cloudflare.com               benign  cloudflare
run $SCRIPT https://openai.com                       benign  openai
run $SCRIPT https://www.mozilla.org                  benign  mozilla
run $SCRIPT https://www.netflix.com                  benign  netflix
run $SCRIPT https://www.spotify.com                  benign  spotify
run $SCRIPT https://www.dropbox.com                  benign  dropbox
run $SCRIPT https://www.salesforce.com               benign  salesforce
run $SCRIPT https://www.paypal.com                   benign  paypal

# ─────────────────────────────────────────────────────────────────────────────
# MALICIOUS SIMULATIONS (5 types × 5 runs = 25)
# Run each type 5 times to get variety in window timing
# ─────────────────────────────────────────────────────────────────────────────

for i in {1..5}; do
    run $SCRIPT ${MALWARE_PATH}/cryptominer.html    malicious  miner${i}
done

for i in {1..5}; do
    run $SCRIPT ${MALWARE_PATH}/exfiltrator.html    malicious  exfil${i}
done

for i in {1..5}; do
    run $SCRIPT ${MALWARE_PATH}/clickfraud.html     malicious  fraud${i}
done

for i in {1..5}; do
    run $SCRIPT ${MALWARE_PATH}/fingerprinter.html  malicious  fp${i}
done

for i in {1..5}; do
    run $SCRIPT ${MALWARE_PATH}/malvertiser.html    malicious  malvert${i}
done

# ─────────────────────────────────────────────────────────────────────────────

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  ALL DONE  [${TOTAL_TASKS}/${TOTAL_TASKS}]"
echo "  CSV: ./training_data/features1.csv"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "Row count:"
wc -l ./training_data/features.csv

echo ""
echo "Label breakdown:"
echo "  benign   : $(grep -c ',benign,'   ./training_data/features.csv || echo 0)"
echo "  malicious: $(grep -c ',malicious,' ./training_data/features.csv || echo 0)"