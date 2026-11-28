"use strict";

const http = require("node:http");
const auth = require("http-auth");
const router = require("./lib/router");

const basic = auth.basic({
  realm: "Enter username and password.",
  file: "./users.htpasswd",
});

const server = http.createServer(
  basic.check((req, res) => {
    router.route(req, res);
  }),
);

server.on("clientError", (e) => {
  console.error("Client Error", e);
});

server.on("error", (e) => {
  console.error("Server Error", e);
});

const port = process.env.PORT || 8000;
server.listen(port, () => {
  console.info(`Listening on ${port}`);
});
