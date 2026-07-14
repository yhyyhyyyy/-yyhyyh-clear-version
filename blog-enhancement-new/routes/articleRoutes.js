const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { articleValidation, searchValidation, handleValidationErrors } = require('../middleware/validators');
const { requireAdmin } = require('../middleware/auth');

// 登录/登出/注册
router.get('/login', articleController.showLogin);
router.post('/login', articleController.login);
router.get('/logout', articleController.logout);
router.get('/register', articleController.showRegister);
router.post('/register', articleController.register);

// 用户相关
router.get('/me', articleController.profilePage);
router.get('/users', articleController.listUsers);
router.get('/user/:id', articleController.viewUser);
router.get('/feed', articleController.followingFeed);
router.post('/follow/:id', articleController.followUser);
router.post('/unfollow/:id', articleController.unfollowUser);

// 公开页面

router.get('/tutorial', articleController.tutorialPage);

router.get('/api/images', articleController.getImages);

router.get('/api/banners', articleController.getBannerImages);

router.get('/about', articleController.aboutPage);
router.get('/', articleController.homePage);
router.get('/article/:id', articleController.viewArticle);
router.get('/articles', articleController.listArticles);
router.get('/search', searchValidation, handleValidationErrors, articleController.searchArticles);
router.get('/new', articleController.newArticlePage);
router.post('/', articleValidation, handleValidationErrors, articleController.createArticle);
router.post('/article/:id/like', articleController.likeArticle);

// 需要管理员权限
router.delete('/:id', requireAdmin, articleController.deleteArticle);
router.get('/edit/:id', requireAdmin, articleController.editArticleForm);
router.put('/:id', requireAdmin, articleValidation, handleValidationErrors, articleController.updateArticle);

module.exports = router;
