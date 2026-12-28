FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma prisma
RUN npm ci && npx prisma generate
COPY src src
COPY tsconfig.json .
RUN npm run build
CMD ["sh","-c","npm run db:deploy && npm start"]
