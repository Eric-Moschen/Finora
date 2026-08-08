FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências
RUN npm ci --prefer-offline --no-audit

# Copiar código-fonte
COPY . .

# Build
RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start:prod"]
