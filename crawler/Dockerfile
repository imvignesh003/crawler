FROM node:20-slim

# Install minimum dependencies for Puppeteer's built-in Chromium
# RUN apt-get update && apt-get install -y \
#     wget \
#     gnupg \
#     ca-certificates \
#     procps \
#     libnss3 \
#     libatk1.0-0 \
#     libatk-bridge2.0-0 \
#     libcups2 \
#     libdrm2 \
#     libxcomposite1 \
#     libxdamage1 \
#     libxrandr2 \
#     libgbm1 \
#     libasound2 \
#     libpangocairo-1.0-0 \
#     libxshmfence1 \
#     --no-install-recommends \
#     && rm -rf /var/lib/apt/lists/*

# Install necessary libs for Puppeteer's Chromium
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    procps \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpangocairo-1.0-0 \
    libxshmfence1 \
    libxkbcommon0 \
    libxfixes3 \
    libxcursor1 \
    libxi6 \
    libxtst6 \
    libxss1 \
    libfontconfig1 \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# ENV for Puppeteer to use a specific cache directory
ENV PUPPETEER_CACHE_DIR=/home/node/.cache/puppeteer

WORKDIR /app
RUN mkdir -p /app/output && chown -R node:node /app

COPY package*.json ./
RUN npm install

# Create cache dir and set permissions before switching user
RUN mkdir -p $PUPPETEER_CACHE_DIR && chown -R node:node /home/node/.cache

# Transition to node user
USER node

# Install the browser as the node user
RUN npx puppeteer browsers install chrome

COPY --chown=node:node . .

ENTRYPOINT ["npm", "start", "--"]
