import React, { useEffect, useState } from "react";
import "./BlogSection.css";
import { Link } from "react-router-dom";
import axios from "axios";

const BlogSection = () => {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    // Fetch blogs from backend
    const fetchBlogs = async () => {
      try {
        const response = await axios.get("http://localhost:5001/blogs");
        setBlogs(response.data);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      }
      console.log("Featured Blog Image:", blogs[0]?.image);
    };

    fetchBlogs();
  }, []);

  return (
    <div className="blog-section">
      <h1 className="blog-title">OUR BLOGS</h1>

      {/* Featured Blog (Latest Blog) */}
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
            <p>{blogs[0].cont.substring(0, 150)}...</p>{" "}
            {/* Short preview of content */}
            <p>{new Date(blogs[0].createdAt).toDateString()}</p>
            <Link to={`/blog/${blogs[0]._id}`} className="read-more">
              Read More
            </Link>
          </div>
        </div>
      )}

      {/* Latest Posts */}
      <h2 className="latest-posts-title">Latest Posts</h2>
      <div className="latest-posts">
        {blogs.slice(1).map((blog) => (
          <Link
            to={`/blog/${blog._id}`}
            key={blog._id}
            className="post-card-link"
          >
            <div className="post-card">
              <img
                src={
                  blog.image
                    ? `http://localhost:5001/${blog.image}`
                    : "/default.png"
                }
                alt={blog.title}
                className="post-image"
              />
              <h3 className="post-title">{blog.title}</h3>
              <p>{blog.cont.substring(0, 80)}...</p>{" "}
              {/* Short preview of content */}
              <p>{new Date(blog.createdAt).toDateString()}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* View More Button */}
      <button className="view-more-button">View More</button>
    </div>
  );
};

export default BlogSection;
