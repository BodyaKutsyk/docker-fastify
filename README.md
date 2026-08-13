# How to start

#### 1. Configure environment variables

Create a `.env` file in the project root and provide the required values. Use `.env.example` as a reference:

````
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=
API_SERVER_PORT=
API_HOST_PORT=
````
#### 2. Start the application with Docker
- For development mode with hot reload: `npm run docker:start:dev`
- For production mode: `npm run docker:start:prod`
- To stop the development containers: `npm run docker:stop:dev`
- To stop the production containers: `npm run docker:stop:prod`

**_Development mode uses the Docker Compose override configuration and watches for source code changes. Production mode uses only the base docker-compose.yml configuration._**

---
# Difference of context size with .gitignore
## Without `.dockerignore`
````
=> [internal] load build context                                                                                                                                                                                              0.2s
=> => **transferring context**: `8.03MB`
docker_sandbox git:(master) ✗ docker images                       
i Info →   U  In Use
IMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA
my_node:latest   901963cb9b5c       1.63GB          411MB
````
## With `.dockerignore`
````
=> [internal] load build context                                                                                                                                                                                              0.1s
=> => **transferring context**: `54.95kB`
➜  docker_sandbox git:(master) ✗ docker images                                  
i Info →   U  In Use
IMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA
my_node:latest   667bf0172322       1.62GB          409MB
````
---
## Comparison of node:24 and node:24-slim
````IMAGE                   ID             DISK USAGE   CONTENT SIZE   EXTRA
my_node:latest          d9148e90a51a       1.64GB          413MB        
my_node_runner:latest   3427f03f4222        326MB         80.5MB   
````

---
### DATABASE before reload: 
````
 sudo docker exec -it postgres psql -U admin -d postgres
psql (17.10 (Debian 17.10-1.pgdg13+1))
Type "help" for help.

postgres=# SELECT * FROM customers;
 customer_id | first_name | last_name |      email       | signup_date | bonus_points 
-------------+------------+-----------+------------------+-------------+--------------
           1 | Тест       | Тест      | test@example.com | 2026-08-13  |          100
(1 row)

postgres=# 
````
### DATABASE AFTER RELOAD:
````
docker compose down
docker compose up -d
sudo docker exec -it postgres psql -U admin -d postgres
psql (17.10 (Debian 17.10-1.pgdg13+1))
Type "help" for help.

postgres=# SELECT * from customers;
 customer_id | first_name | last_name |      email       | signup_date | bonus_points 
-------------+------------+-----------+------------------+-------------+--------------
           1 | Тест       | Тест      | test@example.com | 2026-08-13  |          100
(1 row)

postgres=# 
````

--- 
## Grep checks
1. Multistage check:
````
   grep -c '^FROM' Dockerfile
   3
   
   git:(master) ✗ grep -n 'npm ci' Dockerfile
   4:RUN npm ci
   16:RUN npm ci --omit=dev
````

2. Caching check

````
   git:(master) ✗ grep -n 'COPY' Dockerfile
   3:COPY package*.json ./
   7:COPY tsconfig.json ./
   8:COPY src ./src
   15:COPY --chown=node:node package*.json ./
   17:COPY --chown=node:node --from=builder /app/dist ./dist
````
3. Non-root check gives id=1000 on the prod start and id=0 on the dev start
````
git:(master) ✗ sudo docker run --rm my_api_image id -u
1000
````
4. `.dockerignore` exists:
````
git:(master) ✗ grep -E 'node_modules|\.git' .dockerignore                                                                 
node_modules
.git
````
5. healthcheck works
````
git:(master) ✗ sudo docker ps                                                       
CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS                   PORTS                                         NAMES
3c81226d1f4d   my_api_image   "docker-entrypoint.s…"   5 minutes ago   Up 5 minutes (healthy)   0.0.0.0:80->3012/tcp, [::]:80->3012/tcp       docker_sandbox-api-1
8ca8b2cb7ff0   postgres:17    "docker-entrypoint.s…"   2 hours ago     Up 5 minutes (healthy)   0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp   postgres
➜  docker_sandbox git:(master) ✗ sudo docker inspect --format '{{.State.Health.Status}}' docker_sandbox-api-1

healthy
````