FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências
RUN npm ci --prefer-offline --no-audit

# Copiar código-fonte
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
