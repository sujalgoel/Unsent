# gmail-cli in a container. Logins live in a volume, never in the image:
#   docker build -t gmail-cli .
#   docker run --rm -it -v ~/.config/gmail:/config gmail-cli search "is:unread"
# Link accounts with `gmail link --manual` (no browser in the container).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci --ignore-scripts
COPY bin ./bin
COPY src ./src
COPY test ./test
RUN npx tsc -p tsconfig.json

FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY --from=build /app/dist/bin ./dist/bin
COPY --from=build /app/dist/src ./dist/src
ENV GMAIL_CONFIG_DIR=/config GMAIL_NO_CLIPBOARD=1
VOLUME /config
USER node
ENTRYPOINT ["node", "/app/dist/bin/gmail.js"]
