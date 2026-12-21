.PHONY: dev-backend dev-frontend test build docker-up docker-down clean

dev-backend:
	cd backend && mvn spring-boot:run

dev-frontend:
	cd frontend && npm run dev

test:
	cd backend && mvn test

build:
	cd backend && mvn package -DskipTests
	cd frontend && npm run build

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down

clean:
	rm -rf backend/target backend/data frontend/dist
