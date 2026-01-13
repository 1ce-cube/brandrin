import React from 'react'
import { Link } from 'react-router-dom'
import { LazyLoadImage } from 'react-lazy-load-image-component'
import blogsData from '../../data/blogs.json'

const BlogsSection: React.FC = () => {
  return (
    <section className="blogs-section pb120 pt120">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="common-heading-2">
              <span className="text-effect-2">what's going on</span>
              <h2 className="mb30">Latest Stories</h2>
            </div>
          </div>
        </div>
        <div className="row">
          {blogsData.blogs.map((blog) => (
            <div key={blog.id} className="col-lg-4 mt30">
              <div className="single-blog-post- up-hor shdo">
                <div className="single-blog-img-">
                  <Link to={`/blog/${blog.slug}`}>
                    <LazyLoadImage
                      src={blog.image}
                      alt={blog.title}
                      className="img-fluid"
                      effect="blur"
                    />
                  </Link>
                </div>
                <div className="blog-content-tt">
                  <div className="single-blog-info-">
                    <h4>
                      <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                    </h4>
                    <p>{blog.excerpt}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default BlogsSection

