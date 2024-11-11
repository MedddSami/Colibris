const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController.js');


router.post('/', blogController.createBlog);

// Route to read all blog posts
router.get('/', blogController.readAllBlogs);

// Route to read a blog post by ID
router.get('/:id', blogController.readBlogById);

// Route to update a blog post by ID
router.patch('/:id', blogController.updateBlogById);

// Route to delete a blog post by ID
router.delete('/:id', blogController.deleteBlogById);

module.exports = router;
