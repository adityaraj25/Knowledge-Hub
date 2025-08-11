import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, CheckCircle, GraduationCap, XCircle } from 'lucide-react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';
import { toast } from 'react-toastify';

const API_BASE_URL = 'http://localhost:3001';

const useLessonData = (lessonId) => {
    const navigate = useNavigate();
    const { user } = useUser();
    const auth_token = localStorage.getItem('auth-token');

    const [lesson, setLesson] = useState(null);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isError, setIsError] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    useEffect(() => {
        const fetchLessonData = async () => {
            setIsLoading(true);
            setIsError(false);
            if (!lessonId) {
                console.error('No lessonId found in URL parameters.');
                setIsError(true);
                setIsLoading(false);
                return;
            }

            try {
                const response = await axios.get(`${API_BASE_URL}/lessons/${lessonId}`, {
                    headers: { 'auth-token': auth_token },
                });

                const fetchedLesson = response.data;
                setLesson(fetchedLesson);

                if(fetchedLesson && user.accountType === 'learner') {
                    const progressResponse = await axios.get(`${API_BASE_URL}/enrollment/user/progress/${fetchedLesson.course}`, {
                        headers: { 'auth-token': auth_token },
                    });
                    const completedLessons = progressResponse.data.completedLessons.filter(val => (val===lessonId));
                    
                    setIsCompleted(completedLessons.length > 0);
                }

            } catch (err) {
                console.error('Error fetching lesson data:', err.response?.data?.message || err.message);
                setIsError(true);
                toast.error('Failed to load lesson content.');
            } finally {
                setIsLoading(false);
            }
        };

        if (!user.isLoggedIn) {
            navigate('/login');
        } else {
            fetchLessonData();
        }
    }, [lessonId, auth_token, user.isLoggedIn, navigate]);

    const handleMarkComplete = useCallback(async () => {
        setIsUpdatingStatus(true);
        try {
            await axios.post(
                `${API_BASE_URL}/enrollment/progress`,
                { lessonId: lessonId },
                { headers: { 'auth-token': auth_token } }
            );
            setIsCompleted(true);
            toast.success('Lesson marked as complete!');
        } catch (err) {
            console.error('Failed to mark lesson as complete:', err.response?.data?.message || err.message);
            toast.error('Failed to update lesson status. Please try again.');
        } finally {
            setIsUpdatingStatus(false);
        }
    }, [lessonId, auth_token]);

    return {
        lesson,
        isCompleted,
        isLoading,
        isError,
        isUpdatingStatus,
        handleMarkComplete
    };
};

const LessonPage = () => {
    const { lessonId } = useParams();
    const { user } = useUser();
    const auth_token = localStorage.getItem('auth-token');
    const navigate = useNavigate();

    const {
        lesson,
        isCompleted,
        isLoading,
        isError,
        isUpdatingStatus,
        handleMarkComplete
    } = useLessonData(lessonId, auth_token, user, navigate);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            </div>
        );
    }

    if (isError || !lesson) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-8">
                <XCircle className="w-16 h-16 text-red-500 mb-4" />
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Lesson Not Found</h1>
                <p className="text-lg text-gray-600">The lesson you are looking for could not be found or an error occurred.</p>
                <Link to="/courses" className="mt-6 flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105">
                    <ArrowLeft className="mr-2 w-5 h-5" />
                    Back to Courses
                </Link>
            </div>
        );
    }

    const renderLessonContent = () => {
        if (!lesson.fileType || !lesson.fileId) {
            return (
                <div className="text-center text-red-500 p-8 border border-red-300 rounded-xl bg-red-50">
                    <p className="font-semibold">This lesson has no content or an unsupported type.</p>
                </div>
            );
        }

        const fileUrl = `${API_BASE_URL}/lesson-files/${lesson.fileId}?auth_token=${auth_token}`;

        switch (lesson.fileType) {
            case 'video':
                return (
                    <div className="relative pt-[56.25%] overflow-hidden rounded-xl shadow-lg border border-gray-200">
                        <video
                            src={fileUrl}
                            controls
                            className="absolute top-0 left-0 w-full h-full"
                            title={lesson.title}
                        ></video>
                    </div>
                );
            case 'pdf':
                return (
                    <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200">
                        <iframe
                            src={fileUrl}
                            className="w-full"
                            style={{ height: 'calc(100vh - 250px)' }}
                            title={lesson.title}
                            sandbox="allow-scripts allow-same-origin allow-downloads allow-top-navigation-by-user-activation"
                        ></iframe>
                        <div className="p-4 bg-gray-50 flex justify-center">
                            <button
                                onClick={() => window.open(fileUrl, '_blank')}
                                className="flex items-center justify-center px-4 py-2 rounded-full text-sm font-bold shadow-md bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                            >
                                Open PDF in New Window
                            </button>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="text-center text-red-500 p-8 border border-red-300 rounded-xl bg-red-50">
                        <p className="font-semibold">Unsupported lesson type: <span className="font-mono">{lesson.type}</span></p>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 font-sans flex items-center justify-center">
            <div className="max-w-4xl mx-auto w-full bg-white rounded-2xl shadow-xl p-8">
                <Link to={`/course/${lesson.course}`} className="flex items-center text-blue-600 hover:text-blue-800 font-semibold mb-6 transition-colors">
                    <ArrowLeft className="mr-2 w-5 h-5" />
                    Back to Course
                </Link>
                <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{lesson.title}</h1>
                <p className="text-lg font-light text-gray-500 mb-6">{lesson.description}</p>

                {renderLessonContent()}

                {user.accountType === 'learner' && (
                    <div className="mt-8">
                        <button
                            onClick={handleMarkComplete}
                            disabled={isCompleted || isUpdatingStatus}
                            className={`w-full flex items-center justify-center px-6 py-4 rounded-full text-lg font-bold shadow-lg transition-all duration-300 transform hover:scale-105 ${isCompleted
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {isUpdatingStatus ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Updating...
                                </>
                            ) : isCompleted ? (
                                <>
                                    <CheckCircle className="w-5 h-5 mr-2" />
                                    Lesson Completed
                                </>
                            ) : (
                                <>
                                    <GraduationCap className="w-5 h-5 mr-2" />
                                    Mark as Complete
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LessonPage;
