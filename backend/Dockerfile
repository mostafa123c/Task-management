FROM php:8.2-cli

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader

COPY . .

RUN cp .env.example .env

RUN sed -i 's/DB_HOST=.*/DB_HOST=db/g' .env && \
    sed -i 's/DB_PORT=.*/DB_PORT=3306/g' .env && \
    sed -i 's/DB_DATABASE=.*/DB_DATABASE=taski/g' .env && \
    sed -i 's/DB_USERNAME=.*/DB_USERNAME=taski/g' .env && \
    sed -i 's/DB_PASSWORD=.*/DB_PASSWORD=secret/g' .env

RUN sed -i 's/APP_KEY=.*/APP_KEY=base64:dGhpc2lzYXRlc3RrZXlmb3JkZXZ0ZXN0aW5nMTIzNDU2Nzg=/g' .env

RUN echo "" >> .env && \
    echo "JWT_SECRET=thisisasecretjwtkeythatis64characterslong1234567890abcdefghij" >> .env

RUN composer dump-autoload --optimize

RUN chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache
RUN chmod -R 775 /var/www/storage /var/www/bootstrap/cache

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
