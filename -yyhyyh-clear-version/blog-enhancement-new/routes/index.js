const express = require('express');
const router = express.Router();
const articleRoutes = require('./articleRoutes');
const commentRoutes = require('./commentRoutes');

router.use('/', articleRoutes);
router.use('/', commentRoutes);

module.exports = router;
