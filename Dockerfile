# Space Invaders - Development Dockerfile
# Uses Nginx Alpine - files mounted via volume at runtime

FROM nginx:alpine

# Copy only nginx configuration (files will be mounted as volume)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80
