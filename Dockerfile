# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup Backend and Serve
FROM node:18-alpine
WORKDIR /app

# Install backend dependencies
COPY backend/package*.json ./
RUN npm install --production

# Copy backend source code
COPY backend/ ./

# Copy built frontend assets to public directory
COPY --from=frontend-builder /app/frontend/build ./public

# Create data directory
RUN mkdir -p data

# Expose port
EXPOSE 5000

# Start server
CMD ["node", "server.js"]
