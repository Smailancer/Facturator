# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production PHP + Nginx server
FROM php:8.2-fpm-alpine

# Install Nginx, Supervisor, SQLite & GD dependencies
RUN apk add --no-cache \
    nginx \
    supervisor \
    sqlite \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo pdo_sqlite pdo_mysql gd

WORKDIR /var/www/html

# Copy built frontend assets to Nginx html directory
COPY --from=frontend-builder /app/dist /var/www/html/dist

# Copy PHP backend files & application files
COPY . /var/www/html

# Create database directory & uploads directory with appropriate permissions
RUN mkdir -p /var/www/html/database /var/www/html/api/uploads \
    && chown -R www-data:www-data /var/www/html/database /var/www/html/api/uploads \
    && chmod -R 775 /var/www/html/database /var/www/html/api/uploads

# Copy custom Nginx & Supervisor configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

EXPOSE 80

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
