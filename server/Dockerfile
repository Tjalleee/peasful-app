FROM node:22-slim
WORKDIR /app
COPY package.json index.html manifest.webmanifest sw.js ./
COPY js ./js
COPY css ./css
COPY fonts ./fonts
COPY icons ./icons
COPY server ./server
COPY site ./site
RUN mkdir /data && chown node /data
USER node
ENV DATA=/data/peasful.db HOST=0.0.0.0 PORT=8090
VOLUME /data
EXPOSE 8090
CMD ["node", "server/main.mjs"]
