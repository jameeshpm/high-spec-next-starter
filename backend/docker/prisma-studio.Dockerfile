FROM node:22-alpine

RUN apk add --no-cache libc6-compat

WORKDIR /app

# prisma.config.ts imports dotenv/config and prisma/config; Prisma loads the config as a Node module,
# so these must exist under /app/node_modules (global prisma CLI does not satisfy resolution).
RUN npm install prisma@7.6.0 dotenv@17.3.1

COPY prisma.config.ts ./
COPY backend/prisma ./backend/prisma

EXPOSE 5555

CMD ["npx", "prisma", "studio", "--config", "prisma.config.ts", "--port", "5555", "--browser", "none"]
