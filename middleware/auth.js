const jwt = require('jsonwebtoken');
const User = require('../models/user');
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

async function authMiddleware(req, res, next){
  const token = req.headers.token;
  if(!token) return res.status(401).json({ status :false , message:'missing token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;            // <-- IMPORTANT

    if(!payload) return res.status(401).json({ status :false , message:'invalid' });
    next();
  } catch(err){
    return res.status(401).json({ status :false , message: 'invalid token' });
  }
}

function adminOnly(req, res, next){
  if(!req.user) return res.status(200).json({ status :false , message: 'not auth' });
  if(!req.user.is_admin) return res.status(200).json({ status :false , message:'admin only' });
  next();
}

module.exports = { authMiddleware, adminOnly };
