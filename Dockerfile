FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port (default 3000)
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Start command
CMD ["node", "server.js"]
