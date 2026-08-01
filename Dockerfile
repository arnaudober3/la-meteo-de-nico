# node:22 = Debian bookworm : requis par le binaire workerd que
# @cloudflare/vite-plugin lance en dev. Ne pas passer sur node:22-alpine,
# workerd n'a pas de build musl.
FROM node:22

WORKDIR /app

COPY package*.json ./

# npm ci (et non npm install) : installe les binaires optionnels de la bonne
# plateforme (@cloudflare/workerd-linux-64 / -arm64) à partir du lockfile.
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
