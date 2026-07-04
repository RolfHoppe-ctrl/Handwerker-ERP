FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/frontend ./frontend
RUN npm install --production
ENV PORT=51390
EXPOSE 51390
CMD ["npm", "run", "start"]
