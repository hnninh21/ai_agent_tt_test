# Base image
FROM node:18

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy rest of the source
COPY . .

# Expose port
EXPOSE 8000

# Start the server
CMD ["node", "server.js"]
