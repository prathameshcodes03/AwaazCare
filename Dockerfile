# AwaazCare — Expo Web prototype on port 3000
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npx expo export -p web --output-dir web-build

FROM node:20-alpine
WORKDIR /app
ENV PORT=3000
ENV NODE_ENV=production

COPY --from=build /app/web-build ./web-build
COPY server.js ./

EXPOSE 3000
CMD ["node", "server.js"]
