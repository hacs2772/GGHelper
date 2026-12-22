# GGHelper 웹 - 만들 것(빌드) 없이 파일 그대로 nginx로 보여 줘요
FROM nginx:1.28-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html app.css app.js sw.js manifest.webmanifest icon-192.png icon-512.png icon-maskable-512.png og.jpg /usr/share/nginx/html/
COPY calc/ /usr/share/nginx/html/calc/
COPY games/ /usr/share/nginx/html/games/
COPY photos/ /usr/share/nginx/html/photos/
COPY vendor/ /usr/share/nginx/html/vendor/
COPY fonts/ /usr/share/nginx/html/fonts/
EXPOSE 80
