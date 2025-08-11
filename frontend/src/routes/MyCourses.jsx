import { useEffect, useState } from 'react';
import { Book, Compass, Loader2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useUser } from '../contexts/UserContext';


const MyCourses = () => {
    const { user } = useUser();
    const auth_token = localStorage.getItem('auth-token');

    const [coursesEnrolled, setCoursesEnrolled] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [page, setPage] = useState(0);
    const [limit, setLimit] = useState(10);
    const [hasMore, setHasMore] = useState(true);
    const [totalCourses, setTotalCourses] = useState(0);

    const fetchMoreEnrolledCourses = () => {
    };

    useEffect(() => {
        return async () => {
            try {
                const enrolledCoursesResponse = await axios.get('http://localhost:3001/enrollment/user/all-progress', {
                    headers: {
                        'auth-token': auth_token
                    }
                });
                setCoursesEnrolled(enrolledCoursesResponse.data.courses);
                setTotalCourses(enrolledCoursesResponse.data.total);
            } catch (err) {
                console.error(err.message);
                setHasMore(false);
            } finally {
                setIsLoading(false);
            }
        }
    }, [auth_token, user.userId]);

    if (isLoading && coursesEnrolled.length === 0) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-screen p-8 bg-gray-50 text-center">
                <XCircle className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
                <p className="text-lg text-gray-600">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 md:p-8 lg:p-16">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8">
                Your Enrolled Courses
            </h1>

            {coursesEnrolled.length > 0 ? (
                <InfiniteScroll
                    dataLength={coursesEnrolled.length}
                    next={fetchMoreEnrolledCourses}
                    hasMore={coursesEnrolled.length !== totalCourses}
                    loader={
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    }
                    endMessage={
                        <p className="text-center py-4 text-gray-500 font-medium">
                            You have seen all your enrolled courses.
                        </p>
                    }
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {coursesEnrolled.map(course => (
                            <Link to={`/course/${course.course_id}`} key={course.course_id} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col justify-between transition-transform transform hover:scale-105 cursor-pointer">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                                    <p className="text-sm text-blue-600 font-medium my-2">{course.category}</p>
                                    <p className="text-sm text-gray-500 mb-4">Created by {course.creator}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-700 font-medium mb-2">Progress: {course.progress}%</p>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div
                                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                                            style={{ width: `${course.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </InfiniteScroll>
            ) : (
                !isLoading && !(coursesEnrolled.length === 0) && (
                    <div className="text-center p-8 bg-gray-100 rounded-xl">
                        <Compass className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-lg text-gray-600 font-medium">You are not enrolled in any courses yet.</p>
                        <p className="text-gray-500 mt-2">Start your learning journey by exploring our wide range of courses!</p>
                        <Link className="mt-6 inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" to="/courses">
                            <Book className="mr-2 w-5 h-5" />
                            Explore Courses
                        </Link>
                    </div>
                )
            )}
        </div>
    );
};

export default MyCourses;
