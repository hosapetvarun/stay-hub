@echo off
set DB_HOST=127.0.0.1
set DB_PORT=3306
set DB_USER=stayhub_app
set DB_PASSWORD=tiger
set DB_NAME=stay_hub
set DB_SSL_CA_PATH=./private/mysql-ca.pem
node check-images.js