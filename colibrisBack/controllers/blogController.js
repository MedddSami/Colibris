const Blog = require("../models/Blog");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Uploads/"); // Ensures the destination uses forward slashes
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
    const fileTypes = /jpeg|jpg|png|gif|webp/;
    const extname = fileTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = fileTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only images (JPG, JPEG, PNG, GIF, WEBP) are allowed!"));
    }
  },
});

const createBlog = async (req, res) => {
  try {
    const role = req.user?.role;

    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    if (!req.body.title || !req.body.cont || !req.file?.path) {
      return res
        .status(400)
        .json({ message: "Title, content, and image are required." });
    }

    const blog = new Blog({
      title: req.body.title,
      cont: req.body.cont,
      image: req.file.path.replace(/\\/g, "/"),
    });

    await blog.save();

    res.status(201).json({ message: "Blog created successfully", blog });
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const readAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.status(200).send(blogs);
  } catch (error) {
    res.status(500).send({ message: "Server error", error: error.message });
  }
};

const readBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).send(blog);
  } catch (error) {
    res.status(500).send({ message: "Server error", error: error.message });
  }
};

const updateBlogById = async (req, res) => {
  try {
    const role = req.user?.role;

    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // Prepare update data
    const updateData = {
      title: req.body.title || blog.title,
      cont: req.body.cont || blog.cont,
    };

    // If a new image is provided, update the image field
    if (req.file) {
      updateData.image = req.file.path.replace(/\\/g, "/");
    }

    // Update the blog
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedBlog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json(updatedBlog);
  } catch (error) {
    console.error("Error updating blog:", error);
    res
      .status(400)
      .json({ message: "Error updating blog", error: error.message });
  }
};

const deleteBlogById = async (req, res) => {
  try {
    const role = req.user?.role;

    if (role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json({ message: "Blog deleted successfully", blog });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createBlog: [upload.single("image"), createBlog],
  readAllBlogs,
  readBlogById,
  updateBlogById: [upload.single("image"), updateBlogById],
  deleteBlogById,
};
