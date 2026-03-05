FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Set ownership to node user
RUN chown -R node:node /app

USER node

EXPOSE 9224

CMD ["npm", "start"]
