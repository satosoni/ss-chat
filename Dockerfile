FROM node:20.11.1-slim

RUN apt-get update && apt-get install -y openssl netcat-openbsd

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 8000

CMD ["sh", "run.sh"]