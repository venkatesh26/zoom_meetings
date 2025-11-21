const User = require('../models/user');

async function findById(id){ return await User.findByPk(id); }
async function findByEmail(email){ return await User.findOne({ where: { email } }); }
async function create(data){ return await User.create(data); }

module.exports = { findById, findByEmail, create };
