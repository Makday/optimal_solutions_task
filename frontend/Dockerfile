FROM node:26-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV BACKEND_URL=http://backend:8000
RUN npm run build

CMD ["npm", "start"]
