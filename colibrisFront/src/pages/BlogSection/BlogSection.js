import React, { useEffect, useState } from "react";
import "./BlogSection.css";
import { Link } from "react-router-dom";
import axios from "axios";

const BlogSection = () => {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get("http://localhost:5001/blogs");
        setBlogs(response.data);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <div className="blog-section">
      <h1 className="blog-title">OUR BLOGS</h1>

      {/* Featured Blog (first blog) */}
      {blogs.length > 0 && (
        <div className="featured-blog">
          <img
            src={
              blogs[0].image
                ? `http://localhost:5001/${blogs[0].image}`
                : "/default.png"
            }
            alt="Featured Blog"
            className="featured-image"
          />
          <div className="featured-content">
            <h2>{blogs[0].title}</h2>
            <p>{blogs[0].cont.substring(0, 150)}...</p>
            <p>{new Date(blogs[0].createdAt).toDateString()}</p>
            <Link to={`/blog/${blogs[0]._id}`} className="read-more">
              Read More
            </Link>
          </div>
        </div>
      )}

      {/* Other Blogs */}
      <h2 className="latest-posts-title">Latest Posts</h2>
      <div className="blog-grid">
        {blogs.slice(1).map((blog) => (
          <Link
            to={`/blog/${blog._id}`}
            key={blog._id}
            className="blog-card-link"
          >
            <div className="blog-card">
              <img
                src={
                  blog.image
                    ? `http://localhost:5001/${blog.image}`
                    : "/default.png"
                }
                alt={blog.title}
                className="blog-image"
              />
              <div className="blog-overlay">
                <h2 className="overlay-title">{blog.title}</h2>
                <p className="overlay-preview">
                  {blog.cont?.substring(0, 100)}...
                </p>
                <p className="overlay-date">
                  {new Date(blog.createdAt).toDateString()}
                </p>
                <span className="read-more-btn">Read More</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BlogSection;
