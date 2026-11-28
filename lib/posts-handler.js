'use strict';

const pug = require('pug');
const Cookies = require('cookies');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const crypto = require('node:crypto');
const util = require('./handler-util');
const config = require('../config');

const oneTimeTokenMap = new Map();

function handle(req, res) {
  const cookies = new Cookies(req, res);
  const currentTheme = cookies.get(config.currentThemeKey) || 'light';

  switch (req.method) {
    case 'GET':
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8'
      });
      prisma.post.findMany({
        orderBy: {
          id: 'asc'
        }
      }).then((posts) => {
        const oneTimeToken = crypto.randomBytes(8).toString('hex');
        oneTimeTokenMap.set(req.user, oneTimeToken);
        res.end(pug.renderFile('./views/posts.pug', {
          posts,
          user: req.user,
          oneTimeToken,
          currentTheme
        }));
      });
      break;
    case 'POST':
      let buffer = [];
      req.on('data', (chunk) => {
        buffer.push(chunk);
      }).on('end', () => {
        const body = Buffer.concat(buffer).toString();
        const decoded = new URLSearchParams(body);
        const content = decoded.get('content');
        const requestedOneTimeToken = decoded.get('oneTimeToken');
        if (requestedOneTimeToken && oneTimeTokenMap.get(req.user) === requestedOneTimeToken) {
          oneTimeTokenMap.delete(req.user);
          if (content) {
            prisma.post.create({
              data: {
                content,
                postedBy: req.user
              }
            }).then(() => {
              res.writeHead(303, {
                Location: '/posts'
              });
              res.end();
            });
          } else {
            res.writeHead(303, {
              Location: '/posts'
            });
            res.end();
          }
        } else {
          util.handleBadRequest(req, res);
        }
      });
      break;
    default:
      util.handleBadRequest(req, res);
      break;
  }
}

function handleDelete(req, res) {
  switch (req.method) {
    case 'POST':
      let buffer = [];
      req.on('data', (chunk) => {
        buffer.push(chunk);
      }).on('end', () => {
        const body = Buffer.concat(buffer).toString();
        const decoded = new URLSearchParams(body);
        const id = parseInt(decoded.get('id'));
        const requestedOneTimeToken = decoded.get('oneTimeToken');
        if (requestedOneTimeToken && oneTimeTokenMap.get(req.user) === requestedOneTimeToken) {
          oneTimeTokenMap.delete(req.user);
          prisma.post.findUnique({
            where: {
              id
            }
          }).then((post) => {
            if (req.user === post.postedBy || req.user === 'admin') {
              prisma.post.delete({
                where: {
                  id
                }
              }).then(() => {
                res.writeHead(303, {
                  Location: '/posts'
                });
                res.end();
              });
            } else {
              util.handleBadRequest(req, res);
            }
          });
        } else {
          util.handleBadRequest(req, res);
        }
      });
      break;
    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle,
  handleDelete
};