# Two images from one build, picked with --target:
#   gig-ui      the hosted Gig UI as static files (the API host is baked in at
#               build time, so a shell can never point it elsewhere)
#   web-sample  the web sample: a partner page plus a tiny partner backend
# docker build --target gig-ui --build-arg VITE_MOBTALE_SANDBOX_API_URL=https://api.dev.example.com -t mobtale-gig-ui .
# docker build --target web-sample -t mobtale-web-sample .
FROM node:22-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
COPY packages/api-client/package.json packages/api-client/
COPY packages/bridge/package.json packages/bridge/
COPY packages/gig-ui/package.json packages/gig-ui/
COPY packages/web/package.json packages/web/
RUN npm ci
COPY . .
ARG VITE_MOBTALE_SANDBOX_API_URL=
ARG VITE_MOBTALE_LIVE_API_URL=
RUN VITE_MOBTALE_SANDBOX_API_URL="$VITE_MOBTALE_SANDBOX_API_URL" \
    VITE_MOBTALE_LIVE_API_URL="$VITE_MOBTALE_LIVE_API_URL" \
    npm run build

FROM caddy:2-alpine AS gig-ui
COPY --from=build /src/packages/gig-ui/dist /srv
EXPOSE 8080
CMD ["caddy", "file-server", "--root", "/srv", "--listen", ":8080"]

FROM node:22-alpine AS web-sample
WORKDIR /app
COPY --from=build /src/examples/web-sample examples/web-sample
COPY --from=build /src/packages/web/dist packages/web/dist
ENV SAMPLE_HOST=0.0.0.0 \
    SAMPLE_PORT=5174
USER node
EXPOSE 5174
CMD ["node", "examples/web-sample/server.mjs"]
