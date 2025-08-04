const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    cont: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: false, // Changed to allow updates without requiring a new image
    },
  },
  {
    timestamps: true,
  }
);

const Blog = mongoose.model("Blog", blogSchema);

module.exports = Blog;
