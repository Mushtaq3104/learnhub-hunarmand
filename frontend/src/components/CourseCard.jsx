import { Link } from 'react-router-dom';

function CourseCard({ course }) {
  return (
    <div className="card course-card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <span className="badge bg-primary align-self-start mb-2">{course.category}</span>
        <h5 className="card-title">{course.title}</h5>
        <p className="card-text text-muted">{course.description}</p>

        <div className="mt-auto">
          <p className="small text-secondary mb-2">
            {course.instructor ? course.instructor.name : 'Unknown'} &middot; {course.lessonCount} lesson
            {course.lessonCount === 1 ? '' : 's'}
            {course.enrolledCount > 0 && <> &middot; {course.enrolledCount} enrolled</>}
          </p>
          <div className="d-flex justify-content-between align-items-center">
            <strong>{course.price > 0 ? `$${course.price}` : 'Free'}</strong>
            <Link to={`/courses/${course._id}`} className="btn btn-sm btn-outline-primary">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
