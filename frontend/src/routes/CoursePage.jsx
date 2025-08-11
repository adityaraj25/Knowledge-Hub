import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Book, CheckCircle, Lock, Loader2, ArrowLeft, UserCircle, GraduationCap, ArrowRight, XCircle, Info } from 'lucide-react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';

const API_BASE_URL = 'http://localhost:3001';

const CoursePage = () => {
    const { courseId } = useParams();
    const { user } = useUser();
    const auth_token = localStorage.getItem('auth-token');
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [isError, setIsError] = useState(false);
    const [isUnauthorized, setIsUnauthorized] = useState(false);
    const [isEnrolling, setIsEnrolling] = useState(false);
    const [enrollmentError, setEnrollmentError] = useState('');
    const [isUnenrolling, setIsUnenrolling] = useState(false);
    const [unenrollmentError, setUnenrollmentError] = useState('');
    
    const [showUnenrollConfirmation, setShowUnenrollConfirmation] = useState(false);

    const fetchCourseData = useCallback(async () => {
        setIsLoading(true);
        setIsError(false);
        setIsUnauthorized(false);

        if (!courseId) {
            console.error('No courseId found in URL parameters.');
            setIsLoading(false);
            setIsError(true);
            return;
        }

        try {
            const courseResponse = await axios.get(`${API_BASE_URL}/courses/course/${courseId}`, {
                headers: { 'auth-token': auth_token }
            });
            const fetchedCourse = courseResponse.data;
            setCourse(fetchedCourse);

            if (user.accountType === 'creator') {
                if (fetchedCourse.creator_id !== user.userId) {
                    setIsUnauthorized(true);
                    setIsLoading(false);
                    return;
                }
                const lessonsResponse = await axios.get(`${API_BASE_URL}/lessons/course/${courseId}`, {
                    headers: { 'auth-token': auth_token }
                });
                setLessons(lessonsResponse.data);
            } else if (user.accountType === 'learner') {
                const enrolledResponse = await axios.get(`${API_BASE_URL}/enrollment/user/all-progress`, {
                    headers: { 'auth-token': auth_token }
                });
                const enrolledCourses = enrolledResponse.data.courses;
                const enrolledStatus = enrolledCourses.some(c => c.course_id === courseId);
                setIsEnrolled(enrolledStatus);

                if (enrolledStatus) {
                    const lessonsResponse = await axios.get(`${API_BASE_URL}/lessons/course/${courseId}`, {
                        headers: { 'auth-token': auth_token }
                    });
                    setLessons(lessonsResponse.data);
                }
            }
        } catch (err) {
            console.error('Error fetching course data:', err.response?.data?.message || err.message);
            setIsError(true);
        } finally {
            setIsLoading(false);
        }
    }, [courseId, user.accountType, user.userId, auth_token]);

    useEffect(() => {
        if (!user.isLoggedIn) {
            navigate('/login');
        } else {
            fetchCourseData();
        }
    }, [user.isLoggedIn, navigate, fetchCourseData]);

    const handleEnroll = async () => {
        setIsEnrolling(true);
        setEnrollmentError('');
        try {
            await axios.post(`${API_BASE_URL}/enrollment/enroll`, {
                course_id: course._id
            }, {
                headers: { 'auth-token': auth_token }
            });
            setIsEnrolled(true);
            fetchCourseData();
        } catch (err) {
            console.error('Enrollment failed:', err.response?.data?.message || err.message);
            setEnrollmentError('Failed to enroll. Please try again.');
        } finally {
            setIsEnrolling(false);
        }
    };

    const handleConfirmUnenroll = async () => {
        setIsUnenrolling(true);
        setUnenrollmentError('');
        setShowUnenrollConfirmation(false);
        try {
            await axios.delete(`${API_BASE_URL}/enrollment/unenroll`, {
                data: { course_id: course._id },
                headers: { 'auth-token': auth_token }
            });
            setIsEnrolled(false);
            setLessons([]);
        } catch (err) {
            console.error('Unenrollment failed:', err.response?.data?.message || err.message);
            setUnenrollmentError('Failed to unenroll. Please try again.');
        } finally {
            setIsUnenrolling(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            </div>
        );
    }

    if (isError || !course) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-8">
                <p className="text-xl font-semibold text-gray-700">Course not found or an error occurred.</p>
                <Link to="/courses" className="mt-4 text-blue-600 hover:underline">
                    Browse all courses
                </Link>
            </div>
        );
    }

    if (isUnauthorized) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-8">
                <Lock className="w-16 h-16 text-red-500 mb-4" />
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Unauthorized Access</h1>
                <p className="text-lg text-gray-600">You do not have permission to view this course's content.</p>
                <Link to="/" className="mt-6 flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105">
                    <ArrowLeft className="mr-2 w-5 h-5" />
                    Go to Home
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="min-h-screen bg-gray-100 p-4 font-sans">
                <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden md:flex">
                    <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-blue-600 text-white">
                        <div className="flex items-center space-x-4 mb-4">
                            <Book className="w-12 h-12 text-blue-200" />
                            <h1 className="text-4xl md:text-5xl font-extrabold">{course.title}</h1>
                        </div>
                        <p className="text-lg md:text-xl font-light opacity-80">{course.category}</p>
                        <p className="mt-4 text-sm md:text-base flex items-center font-medium">
                            <UserCircle className="w-5 h-5 mr-2 opacity-75" />
                            Created by: {course.creator}
                        </p>
                        <div className="mt-8">
                            <h2 className="text-2xl font-bold mb-4">About this Course</h2>
                            <p className="text-base leading-relaxed opacity-90 whitespace-pre-wrap">{course.description}</p>
                        </div>
                        <div className="mt-8">
                            <span className={`inline-block py-2 px-6 rounded-full text-sm font-semibold shadow-lg ${course.is_published ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}>
                                {course.is_published ? 'Published' : 'Draft'}
                            </span>
                        </div>
                    </div>

                    <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col">
                        <h2 className="text-3xl font-bold text-gray-800 mb-6">Course Content</h2>
                        {user.accountType === 'learner' && !isEnrolled && (
                            <div className="text-center p-8 bg-blue-50 rounded-xl border-2 border-dashed border-blue-200">
                                <p className="text-xl font-bold text-blue-800 mb-4">Unlock Your Learning Journey!</p>
                                <p className="text-gray-600 mb-6">Enroll now to get instant access to all the course lessons and materials.</p>
                                <button
                                    onClick={handleEnroll}
                                    disabled={isEnrolling}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-full shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {isEnrolling ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <GraduationCap className="w-5 h-5 mr-2" />}
                                    {isEnrolling ? 'Enrolling...' : 'Enroll Now'}
                                </button>
                                {enrollmentError && <p className="mt-4 text-red-500 text-sm">{enrollmentError}</p>}
                            </div>
                        )}

                        {(user.accountType === 'creator' || isEnrolled) && (
                            <div className="flex flex-col flex-grow">
                                <div className="mb-6 self-end flex items-center space-x-4">
                                    {user.accountType === 'creator' && (
                                        <Link className="flex items-center text-blue-600 hover:text-blue-800 font-semibold transition-colors" to={`/manage-course/${courseId}`}>
                                            Manage Course <ArrowRight className="ml-2 w-4 h-4" />
                                        </Link>
                                    )}
                                    {user.accountType === 'learner' && isEnrolled && (
                                        <button
                                            onClick={() => setShowUnenrollConfirmation(true)} // Open confirmation modal
                                            disabled={isUnenrolling}
                                            className="flex items-center text-red-600 hover:text-red-800 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isUnenrolling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <XCircle className="w-4 h-4 mr-2" />}
                                            Unenroll
                                        </button>
                                    )}
                                </div>
                                {unenrollmentError && <p className="mb-4 text-center text-red-500 text-sm">{unenrollmentError}</p>}
                                {lessons.length > 0 ? (
                                    <ul className="space-y-4">
                                        {lessons.map(lesson => (
                                            <li key={lesson._id} className="bg-gray-50 p-6 rounded-xl flex items-center justify-between border border-gray-200 hover:bg-gray-100 transition-colors">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-10 h-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full">
                                                        <CheckCircle className="w-5 h-5" />
                                                    </div>
                                                    <span className="text-lg font-medium text-gray-800">{lesson.title}</span>
                                                </div>
                                                <Link to={`/lesson/${lesson._id}`} className="text-sm text-blue-600 hover:underline font-semibold">
                                                    View Lesson
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center p-8 bg-gray-100 rounded-xl">
                                        <p className="text-lg text-gray-600 font-medium">There are no lessons available yet.</p>
                                        <p className="text-gray-500 mt-2">Check back soon for new content!</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {user.accountType === 'learner' && !isEnrolled && (
                            <div className="mt-8 text-center text-gray-500">
                                <Lock className="w-8 h-8 mx-auto mb-2" />
                                <p>Enroll to unlock and view the course lessons.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showUnenrollConfirmation && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full text-center transform scale-95 md:scale-100 transition-transform">
                        <div className="flex items-center justify-center mb-4">
                            <Info className="h-10 w-10 text-red-500 mr-4" />
                            <h3 className="text-2xl font-bold text-gray-900">Confirm Unenrollment</h3>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to unenroll from **{course.title}**? This action cannot be undone.
                        </p>
                        <div className="flex flex-col md:flex-row justify-center space-y-4 md:space-y-0 md:space-x-4">
                            <button
                                onClick={() => setShowUnenrollConfirmation(false)}
                                className="w-full md:w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-full transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmUnenroll}
                                disabled={isUnenrolling}
                                className="w-full md:w-1/2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {isUnenrolling ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <XCircle className="w-5 h-5 mr-2" />}
                                {isUnenrolling ? 'Unenrolling...' : 'Confirm Unenroll'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CoursePage;
