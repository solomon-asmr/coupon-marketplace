# Start with a Node.js base image
# Think of it as: "Start with a computer that already has Node.js installed"
FROM node:20-alpine

# Create a folder inside the container to work in
WORKDIR /app

# Copy package.json first (so Docker can cache the npm install step)
# This is an optimization trick — explained below
COPY package*.json ./

# Install all dependencies
RUN npm install

# NOW copy all the rest of the code
COPY . .

# Tell Docker: "This app uses port 5000"
EXPOSE 5000

# The command to start the app
CMD ["node", "src/server.js"]