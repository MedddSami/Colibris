const Blog = require("../models/Blog");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Ensures the destination uses forward slashes
  },
  filename: (req, file, cb) => {
    let fileName = `${Date.now()}-${file.originalname}`;
    fileName = fileName.replace(/\\/g, "/"); // Replace any backslashes
    cb(null, fileName);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|gif|webp/; // Added GIF & WebP support
    const extname = fileTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = fileTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb("Error: Only images (JPG, JPEG, PNG, GIF, WEBP) are allowed!");
    }
    limits: {
      fileSize: 1024 * 1024 * 5;
    } // Limit file size to 5MB
  },
});

const createBlog = async (req, res) => {
  try {
    const role = req.user?.role;

    // Check if the user is an admin
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    // Validate required fields
    if (!req.body.title || !req.body.cont || !req.file?.path) {
      return res
        .status(400)
        .json({ message: "Title, content, and image are required." });
    }

    // Create a new blog entry
    const blog = new Blog({
      title: req.body.title,
      cont: req.body.cont,
      image: req.file.path.replace(/\\/g, "/"),
    });

    // Save the blog to the database
    await blog.save();

    // Respond with the created blog
    res.status(201).json({ message: "Blog created successfully", blog });
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

const readAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.status(200).send(blogs);
  } catch (error) {
    res.status(500).send(error);
  }
};

const readBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).send();
    }
    res.status(200).send(blog);
  } catch (error) {
    res.status(500).send(error);
  }
};

const updateBlogById = async (req, res) => {
  try {
    const role = req.user?.role;

    // Check if the user is an admin
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!blog) {
      return res.status(404).send();
    }
    res.status(200).send(blog);
  } catch (error) {
    res.status(400).send(error);
  }
};

const deleteBlogById = async (req, res) => {
  try {
    const role = req.user?.role;

    // Check if the user is an admin
    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).send();
    }
    res.status(200).send(blog);
  } catch (error) {
    res.status(500).send(error);
  }
};

module.exports = {
  createBlog: [upload.single("image"), createBlog],
  readAllBlogs,
  readBlogById,
  updateBlogById,
  deleteBlogById,
};
