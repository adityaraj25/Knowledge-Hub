import { useCallback, useEffect, useState } from 'react';
import { Book, GraduationCap, Users, PlusCircle, ArrowRight, Lightbulb, TrendingUp, Compass, UserCircle, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';

const HomePage = () => {
    const navigate = useNavigate();
    const { user } = useUser();
    const auth_token = localStorage.getItem('auth-token');

    const loggedOutView = () => (
        <div className="flex flex-col items-center py-16 px-4 md:px-8 lg:px-16 text-center">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-4 animate-fade-in-down">
                    Learn and Grow with Knowledge Hub
                </h1>
                <p className="text-lg md:text-xl text-gray-600 mb-8 animate-fade-in-up">
                    Discover a world of courses, from web development to digital marketing. Our platform provides an engaging and interactive learning experience for students of all levels.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in-up">
                    <Link className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" to="/courses">
                        Explore Courses
                    </Link>
                    <Link className="bg-white text-blue-600 border border-blue-600 font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" to="/signup">
                        Sign Up
                    </Link>
                </div>
            </div>

            <div className="mt-20 w-full">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Choose Us?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <GraduationCap className="w-10 h-10 text-blue-600 mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Engaging Courses</h3>
                        <p className="text-gray-600">Access a wide variety of courses with high-quality, multimedia content.</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <Users className="w-10 h-10 text-blue-600 mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Community Support</h3>
                        <p className="text-gray-600">Connect with a community of learners and creators to share knowledge.</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <TrendingUp className="w-10 h-10 text-blue-600 mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Track Your Progress</h3>
                        <p className="text-gray-600">Easily monitor your learning journey and celebrate your milestones.</p>
                    </div>
                </div>
            </div>
        </div>
    );

    const learnerView = () => {
        const [loading, setLoading] = useState(true);
        const [coursesEnrolled, setCoursesEnrolled] = useState([]);
        const [courses, setCourses] = useState([]);

        useEffect(() => {
            const fetchEnrolledCourses = async () => {
                try {
                    const enrolledCoursesResponse = await axios.get('http://localhost:3001/enrollment/user/all-progress', {
                        headers: {
                            'auth-token': auth_token
                        }
                    });
                    const enrolledCoursesData = enrolledCoursesResponse.data;
                    setCoursesEnrolled(enrolledCoursesData.courses);
                } catch (err) {
                    console.log(err.message);
                }
            };

            const fetchAllCourses = async () => {
                try {
                    const allCoursesResponse = await axios.get('http://localhost:3001/courses', {
                        headers: {
                            'auth-token': auth_token
                        }
                    });
                    setCourses(allCoursesResponse.data.courses);
                } catch (err) {
                    console.error(err.message);
                }
            };

            const fetchData = async () => {
                setLoading(true);
                await fetchEnrolledCourses();
                await fetchAllCourses();
                setLoading(false);
            };

            fetchData();
        }, [auth_token]);

        const handleCourseClick = (courseId) => {
            navigate(`/course/${courseId}`);
        }

        if (loading) {
            return (
                <div className="flex justify-center items-center h-screen bg-gray-50">
                    <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                </div>
            );
        }

        return (
            <div className="p-4 md:p-8 lg:p-16">
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8">
                    Welcome back, {user.firstName}! 👋
                </h1>

                <div className="mb-12">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Your Enrolled Courses</h2>
                        <Link className="flex items-center text-blue-600 hover:text-blue-800 font-semibold transition-colors" to="/my-courses">
                            View All
                            <ArrowRight className="ml-2 w-4 h-4" />
                        </Link>
                    </div>
                    {coursesEnrolled.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {coursesEnrolled.slice(0, 4).map(course => (
                                <div key={course.course_id} onClick={() => handleCourseClick(course.course_id)} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col justify-between transition-transform transform hover:scale-105 cursor-pointer">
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
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-gray-100 rounded-xl">
                            <Compass className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-lg text-gray-600 font-medium">You are not enrolled in any courses yet.</p>
                            <p className="text-gray-500 mt-2">Start your learning journey by exploring our wide range of courses!</p>
                            <Link className="mt-6 flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mx-auto" to="/courses">
                                <Book className="mr-2 w-5 h-5" />
                                Explore Courses
                            </Link>
                        </div>
                    )}
                </div>

                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Discover More Courses</h2>
                        <Link className="flex items-center text-blue-600 hover:text-blue-800 font-semibold transition-colors" to="/courses">
                            Browse All
                            <ArrowRight className="ml-2 w-4 h-4" />
                        </Link>
                    </div>
                    {courses.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {courses.slice(0, 4).map(course => (
                                <div key={course._id} onClick={() => handleCourseClick(course._id)} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col justify-between transition-transform transform hover:scale-105 cursor-pointer">
                                    <Book className="w-10 h-10 text-gray-500 mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                                    <p className="text-sm text-blue-600 font-medium my-2">{course.category}</p>
                                    <p className="text-sm text-gray-500">Created by {course.creator}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-gray-100 rounded-xl">
                            <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-lg text-gray-600 font-medium">There are no courses to discover at the moment.</p>
                            <p className="text-gray-500 mt-2">Check back soon for new and exciting content!</p>
                        </div>
                    )}
                </div>
            </div>
        )
    };

    const creatorView = () => {
        const [creatorCourses, setCreatorCourses] = useState([]);
        const [totalCourses, setTotalCourses] = useState(0);
        const [totalLearners, setTotalLearners] = useState(0);
        const [totalEnrollmentsToday, setTotalEnrollmentsToday] = useState(0);
        const [isLoading, setIsLoading] = useState(true);
        const [hasMore, setHasMore] = useState(true);
        const [page, setPage] = useState(1);
        const limit = 10;

        const fetchMoreCreatorCourses = async () => {
            try {
                const response = await axios.get(`http://localhost:3001/courses/creator/${user.userId}?page=${page+1}&limit=${limit}`, {
                    headers: { 'auth-token': auth_token }
                });
                setPage(page+1);
                const newCreatorCoursesList = creatorCourses.concat(response.data.courses);
                setCreatorCourses(newCreatorCoursesList)
            } catch (err) {
                console.error(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        useEffect(() => {
            const fetchInitialCourses = async () => {
                if(!user.isLoggedIn) {
                    return;
                }
                try {
                    const response = await axios.get(`http://localhost:3001/courses/creator/${user.userId}?page=${1}&limit=${limit}`, {
                        headers: { 'auth-token': auth_token }
                    });
                    setCreatorCourses(response.data.courses)
                    setTotalCourses(response.data.totalCourses)
                    setPage(1);
                } catch (err) {
                    console.error(err.message);
                    setHasMore(false);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchInitialCourses();
        }, [auth_token, user.userId]);

        useEffect(() => {
            const fetchTotalEnrollments = async () => {
                if (auth_token && user.isLoggedIn) {
                    try {
                        const res = await axios.get(`http://localhost:3001/enrollment/${user.userId}`, {
                            headers: { 'auth-token': auth_token }
                        });
                        if (res.status === 200) {
                            setTotalLearners(res.data.totalEnrollments);
                        }
                    } catch (err) {
                        console.error(err.message);
                    }
                }
            };
            fetchTotalEnrollments();
        }, [auth_token, user.userId]);

        useEffect(() => {
            const fetchTodayEnrollments = async () => {
                if (auth_token && user.isLoggedIn) {
                    try {
                        const res = await axios.get(`http://localhost:3001/enrollment/${user.userId}/enrolled-today`, {
                            headers: { 'auth-token': auth_token }
                        });
                        if (res.status === 200) {
                            setTotalEnrollmentsToday(res.data.totalEnrollmentsToday);
                        }
                    } catch (err) {
                        console.error(err.message);
                    }
                }
            };
            fetchTodayEnrollments();
        }, [auth_token, user.userId]);

        const handleCourseClick = (courseId) => {
            navigate(`/course/${courseId}`);
        }

        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-screen bg-gray-50">
                    <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                </div>
            );
        }

        return (
            <div className="p-4 md:p-8 lg:p-16">
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8">
                    Hello, {user.firstName}! 👋
                </h1>

                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 md:mb-0">Your Creator Dashboard</h2>
                    <Link className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" to="/add-course">
                        <PlusCircle className="mr-2 w-5 h-5" />
                        Create New Course
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <div className="flex items-center mb-4">
                            <Book className="w-10 h-10 text-blue-600 mr-4" />
                            <div>
                                <p className="text-gray-500 text-sm">Total Courses</p>
                                <h3 className="text-2xl font-bold text-gray-900">{totalCourses}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <div className="flex items-center mb-4">
                            <Users className="w-10 h-10 text-blue-600 mr-4" />
                            <div>
                                <p className="text-gray-500 text-sm">Total Learners</p>
                                <h3 className="text-2xl font-bold text-gray-900">{totalLearners}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 transition-transform transform hover:scale-105">
                        <div className="flex items-center mb-4">
                            <Lightbulb className="w-10 h-10 text-blue-600 mr-4" />
                            <div>
                                <p className="text-gray-500 text-sm">New Enrollments Today</p>
                                <h3 className="text-2xl font-bold text-gray-900">{totalEnrollmentsToday}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Your Courses</h2>
                    {creatorCourses.length > 0 ? (
                        <div id="creator-courses-list" className="h-96 overflow-y-auto overflow-x-hidden">
                            <InfiniteScroll
                                dataLength={creatorCourses.length}
                                next={fetchMoreCreatorCourses}
                                hasMore={creatorCourses.length !== totalCourses}
                                loader={<div className="flex justify-center py-4"><Loader2 className="animate-spin" /></div>}
                                scrollableTarget="creator-courses-list"
                            >
                                <div className="grid grid-cols-1 gap-4 px-7">
                                    {creatorCourses.map(course => (
                                        <div key={course._id} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex items-center justify-between transition-transform transform hover:scale-105 cursor-pointer">
                                            <div className="flex-1" onClick={() => handleCourseClick(course._id)}>
                                                {/* Added a flex container for title and status */}
                                                <div className="flex items-center mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                                                    {/* Status badge */}
                                                    <span
                                                        className={`ml-4 py-1 px-3 rounded-full text-xs font-semibold ${course.is_published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
                                                    >
                                                        {course.is_published ? 'Published' : 'Draft'}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-500">Category: {course.category}</p>
                                            </div>
                                            <Link className="bg-gray-100 text-blue-600 hover:bg-gray-200 font-semibold py-2 px-4 rounded-full transition-colors" to={`manage-course/${course._id}`}>
                                                Manage Course
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </InfiniteScroll>
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-gray-100 rounded-xl">
                            <Compass className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-lg text-gray-600 font-medium">You haven't created any courses yet.</p>
                            <p className="text-gray-500 mt-2">Start your journey as a creator by publishing your first course!</p>
                            <Link className="mt-6 flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mx-auto" to="/add-course">
                                <PlusCircle className="mr-2 w-5 h-5" />
                                Create Your First Course
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <main className="container mx-auto">
                {!user.isLoggedIn && loggedOutView()}
                {user.isLoggedIn && user.accountType === 'learner' && learnerView()}
                {user.isLoggedIn && user.accountType === 'creator' && creatorView()}
            </main>
        </div>
    );
};

export default HomePage;
