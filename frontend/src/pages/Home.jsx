import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCourses } from '../services/api';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import heroImage from '../assets/hero.jpg';

function Home() {
  const [featured, setFeatured] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchCourses()
      .then((res) => setFeatured(res.data.slice(0, 3)))
      .catch(() => {}); // the home page still works without featured courses
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-7">
              <img
                src={heroImage}
                alt="Illustration of online education: laptop, books and a graduation cap"
                className="hero-img"
              />
            </div>

            <div className="col-lg-5">
              <span className="badge hero-badge mb-3">Online learning platform</span>
              <h1 className="display-5 fw-bold hero-title">Let&apos;s learn something new today</h1>
              <p className="lead hero-lead">
                LearnHub connects students with instructors. Browse courses, enroll in what
                interests you and track your progress, or share your own knowledge by
                creating a course.
              </p>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/courses" className="btn btn-primary btn-lg">Browse Courses</Link>
                {user ? (
                  <Link to="/dashboard" className="btn btn-outline-primary btn-lg">My Dashboard</Link>
                ) : (
                  <Link to="/register" className="btn btn-outline-primary btn-lg">Get Started</Link>
                )}
              </div>

              <ul className="hero-points">
                <li>Learn at your own pace</li>
                <li>Track your progress lesson by lesson</li>
                <li>Learn from instructors who create the courses</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <h3 className="mb-4">Latest Courses</h3>
        {featured.length === 0 ? (
          <p className="text-muted">No courses yet. Check back soon!</p>
        ) : (
          <div className="row g-4">
            {featured.map((course) => (
              <div className="col-md-4" key={course._id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Home;
