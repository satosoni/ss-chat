"use strict";

const fs = require("node:fs");
const Cookies = require("cookies");
const config = require("../config");

function handle404(req, res) {
  res.writeHead(404, {
    "Content-Type": "text/html; charset=utf-8",
  });
  res.write("<h1>404 Not Found</h1><p>ページがみつかりません</p>");
  res.end();
}

function handleBadRequest(req, res) {
  res.writeHead(400, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  res.end("未対応のリクエストです");
}

function handleLogout(req, res) {
  res.writeHead(401, {
    "Content-Type": "text/html; charset=utf-8",
  });
  res.end('<h1>ログアウトしました</h1><a href="/posts">ログイン</a>');
}

function handleChangeTheme(req, res) {
  const cookies = new Cookies(req, res);
  const currentTheme = cookies.get(config.currentThemeKey) || "light";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  cookies.set(config.currentThemeKey, nextTheme, {
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  res.writeHead(303, {
    Location: "/posts",
  });
  res.end();
}

module.exports = {
  handle404,
  handleBadRequest,
  handleLogout,
  handleChangeTheme,
};
