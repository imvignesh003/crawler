#!/usr/bin/env bash

set -euo pipefail

SCRIPT="node collect-data.js"
PWD_PATH="$(pwd)"
MALWARE_PATH="file://${PWD_PATH}/malware_simulations"


TOTAL_TASKS=0
CURRENT_TASK=0

task() {
  TOTAL_TASKS=$((TOTAL_TASKS + 1))
}

run() {
  CURRENT_TASK=$((CURRENT_TASK + 1))
  PERCENT=$((CURRENT_TASK * 100 / TOTAL_TASKS))

  echo
  echo "================================================="
  echo "[${CURRENT_TASK}/${TOTAL_TASKS}] (${PERCENT}%)"
  echo "→ $*"
  echo "================================================="
  $*
}

echo "=== Calculating total tasks ==="

#################################
# COUNT TASKS FIRST
#################################

# Benign (core + extras)
for _ in {1..40}; do task; done

# Malware (5 types × 5 runs)
for _ in {1..25}; do task; done

echo "Total tasks: ${TOTAL_TASKS}"
echo
echo "=== Starting data collection ==="
echo "Working directory: ${PWD_PATH}"

#################################
# BENIGN – Diverse real-world sites
#################################

run $SCRIPT https://www.wikipedia.org benign wikipedia
run $SCRIPT https://github.com benign github
run $SCRIPT https://stackoverflow.com benign stackoverflow
run $SCRIPT https://www.reddit.com benign reddit
run $SCRIPT https://www.nytimes.com benign nytimes
run $SCRIPT https://www.amazon.com benign amazon
run $SCRIPT https://www.youtube.com benign youtube
run $SCRIPT https://www.linkedin.com benign linkedin
run $SCRIPT https://www.twitter.com benign twitter
run $SCRIPT https://www.medium.com benign medium

# SPAs
run $SCRIPT https://reactjs.org benign reactjs
run $SCRIPT https://www.figma.com benign figma
run $SCRIPT https://codesandbox.io benign codesandbox
run $SCRIPT https://notion.so benign notion
run $SCRIPT https://trello.com benign trello

# E-commerce
run $SCRIPT https://www.ebay.com benign ebay
run $SCRIPT https://www.etsy.com benign etsy
run $SCRIPT https://www.walmart.com benign walmart

# News
run $SCRIPT https://www.bbc.com benign bbc
run $SCRIPT https://www.cnn.com benign cnn
run $SCRIPT https://www.theguardian.com benign guardian

# Tech
run $SCRIPT https://www.techcrunch.com benign techcrunch
run $SCRIPT https://www.wired.com benign wired
run $SCRIPT https://www.theverge.com benign theverge

# Documentation
run $SCRIPT https://docs.python.org benign python_docs
run $SCRIPT https://developer.mozilla.org benign mdn
run $SCRIPT https://nodejs.org benign nodejs

# Minimal
run $SCRIPT https://example.com benign example
run $SCRIPT https://httpbin.org benign httpbin
run $SCRIPT https://jsonplaceholder.typicode.com benign jsonapi

# Extra diversity (10+)
run $SCRIPT https://www.apple.com benign apple
run $SCRIPT https://www.microsoft.com benign microsoft
run $SCRIPT https://www.cloudflare.com benign cloudflare
run $SCRIPT https://openai.com benign openai
run $SCRIPT https://www.mozilla.org benign mozilla
run $SCRIPT https://www.netflix.com benign netflix
run $SCRIPT https://www.spotify.com benign spotify
run $SCRIPT https://www.dropbox.com benign dropbox
run $SCRIPT https://www.salesforce.com benign salesforce
run $SCRIPT https://www.paypal.com benign paypal

#################################
# MALICIOUS SIMULATIONS
#################################

for i in {1..5}; do
  run $SCRIPT ${MALWARE_PATH}/cryptominer.html malicious miner${i}
done

for i in {1..5}; do
  run $SCRIPT ${MALWARE_PATH}/exfiltrator.html malicious exfil${i}
done

for i in {1..5}; do
  run $SCRIPT ${MALWARE_PATH}/clickfraud.html malicious fraud${i}
done

for i in {1..5}; do
  run $SCRIPT ${MALWARE_PATH}/fingerprinter.html malicious fp${i}
done

for i in {1..5}; do
  run $SCRIPT ${MALWARE_PATH}/malvertiser.html malicious malvert${i}
done

echo
echo "==============================================="
echo "✔ ALL COLLECTIONS COMPLETED (${TOTAL_TASKS}/${TOTAL_TASKS})"
echo "==============================================="
