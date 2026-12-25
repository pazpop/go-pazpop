# Un navigateur jetable, pour refaire les images et la vidéo du kit de presse. Usage : voir presskit.mjs.
FROM node:24-alpine
RUN apk add --no-cache chromium ffmpeg
WORKDIR /outil
RUN npm init -y > /dev/null && npm install playwright-core@1 && npx playwright-core install ffmpeg
COPY presskit.mjs affiches.mjs ./
CMD ["node", "presskit.mjs"]
