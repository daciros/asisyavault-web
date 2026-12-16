# Stage 1: Build React CRA + Tailwind
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
ARG REACT_APP_API_URL=http://localhost:8080
ARG REACT_APP_ENCRYPTION_MASTER_KEY=CLAVE_MAESTRA_AES_256_DE_32_BYTES!
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_ENCRYPTION_MASTER_KEY=$REACT_APP_ENCRYPTION_MASTER_KEY
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine AS final
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
