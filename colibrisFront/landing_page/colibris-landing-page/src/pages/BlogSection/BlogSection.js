import React from "react";
import "./BlogSection.css";
import { Link } from "react-router-dom";
const imageC = require("../../assets/images/blog1.jpg");

const BlogSection = () => {
  return (
    <div className="blog-section">
      <h1 className="blog-title">OUR BLOGS</h1>

      {/* Featured Blog */}
      <div className="featured-blog">
        <img src={imageC} alt="Featured Blog" className="featured-image" />
        <div className="featured-content">
          <span className="tag">Technology</span>
          <h2>
            The Impact of Technology on the Workplace: How Technology is
            Changing
          </h2>
          <p>By Jason Frederick - August 29, 2022</p>
        </div>
      </div>

      {/* Latest Posts */}
      <h2 className="latest-posts-title">Latest Post</h2>
      <div className="latest-posts">
        {Array(5)
          .fill()
          .map((_, index) => (
            <Link to="/blog-details" key={index} className="post-card-link">
              <div className="post-card">
                <img
                  src={imageC}
                  alt={`Blog Post ${index + 1}`}
                  className="post-image"
                />
                <span className="post-tag">Technology</span>
                <h3 className="post-title">
                  The Impact of Technology on the Workplace: How Technology is
                  Changing
                </h3>
                <p>By Author Name - August 29, 2022</p>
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
