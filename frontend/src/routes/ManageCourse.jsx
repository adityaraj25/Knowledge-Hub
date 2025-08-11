import axios from 'axios';
import { Loader2, Pencil, Trash2, Save, X, FileText, Video } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useParams } from 'react-router-dom';

const ManageCourse = () => {
    const { courseId } = useParams();
    const auth_token = localStorage.getItem('auth-token');

    const [courseData, setCourseData] = useState({
        title: '',
        description: '',
        is_published: false,
    });

    const [lessons, setLessons] = useState([]);
    const [newLessonFile, setNewLessonFile] = useState(null);
    const [newLessonTitle, setNewLessonTitle] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [isDraggingOver, setIsDraggingOver] = useState(false);

    const [editingLessonId, setEditingLessonId] = useState(null);
    const [editedLessonTitle, setEditedLessonTitle] = useState('');

    const [showDeleteCourseModal, setShowDeleteCourseModal] = useState(false);
    const [showDeleteLessonModal, setShowDeleteLessonModal] = useState(false);
    const [lessonToDelete, setLessonToDelete] = useState(null);

    const fileInputRef = useRef(null);

    useEffect(() => {
        if (courseId) {
            fetchCourseData();
        } else {
            setError('Course ID not provided.');
        }
    }, [courseId]);

    const fetchCourseData = async () => {
        setLoading(true);
        setError(null);
        if (auth_token) {
            axios.get(`http://localhost:3001/courses/course/${courseId}`, {
                headers: {
                    'auth-token': auth_token
                }
            }).then(res => {
                const courseResponseData = res.data;
                if (res.status === 200) {
                    setCourseData({
                        title: courseResponseData.title,
                        description: courseResponseData.description,
                        is_published: courseResponseData.is_published
                    });
                } else {
                    setError('Failed to fetch course details.')
                }

                axios.get(`http://localhost:3001/lessons/course/${courseId}`)
                    .then(res => {
                        const lessonsResponseData = res.data;
                        if (res.status === 200) {
                            setLessons(lessonsResponseData);
                        } else {
                            setError('Failed to fetch lessons.')
                        }
                    }).catch(err => {
                        console.error(err);
                        setError(err.message);
                    }).finally(() => {
                        setLoading(false);
                    });
            }).catch(err => {
                console.error(err);
                setError(err.message);
            }).finally(() => {
                setLoading(false);
            });
        } else {
            setError('Auth token not found');
            setLoading(false);
        }
    };

    const handleCourseChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prevData => ({ ...prevData, [name]: value }));
    };

    const handlePublishToggle = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        const newPublishStatus = !courseData.is_published;

        if (auth_token) {
            const updateCourseBody = { is_published: newPublishStatus };
            axios.put(`http://localhost:3001/courses/updatecourse/${courseId}`, updateCourseBody, {
                headers: {
                    'auth-token': auth_token
                }
            }).then(res => {
                if (res.status === 202) {
                    setSuccessMessage(`Course status updated to ${newPublishStatus ? 'Published' : 'Unpublished'}.`);
                    setCourseData(prevData => ({ ...prevData, is_published: newPublishStatus }));
                } else {
                    setError('Failed to update course status');
                }
            }).catch(err => {
                console.error(err);
                setError(err.message || 'An unexpected error occurred during course update.');
            }).finally(() => {
                setLoading(false);
            });
        } else {
            setError('Auth token not found');
            setLoading(false);
        }
    };

    const handleSaveChanges = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        if (!auth_token) {
            setError('Auth token not found');
            setLoading(false);
            return;
        }

        try {
            await axios.put(
                `http://localhost:3001/courses/updatecourse/${courseId}`,
                { title: courseData.title, description: courseData.description },
                { headers: { 'auth-token': auth_token } }
            );

            if (lessons.length > 0) {
                const allLessonsOrder = lessons.map(lesson => lesson._id);
                await axios.put(
                    `http://localhost:3001/lessons/${courseId}/${lessons[0]._id}`,
                    { allLessonsOrder },
                    { headers: { 'auth-token': auth_token } }
                );
            }
            setSuccessMessage('Course details and lesson order saved successfully!');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'An unexpected error occurred while saving.');
        } finally {
            setLoading(false);
        }
    };


    const handleAddLesson = async (e) => {
        e.preventDefault();
        if (!newLessonFile) {
            setError('Please select a file to upload.');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        const formData = new FormData();
        formData.append('courseId', courseId)
        formData.append('title', newLessonTitle);
        formData.append('serialNumber', lessons.length + 1);
        formData.append('fileType', newLessonFile.type.startsWith('video') ? 'video' : 'pdf');
        formData.append('contentType', newLessonFile.type);
        formData.append('file', newLessonFile);

        try {
            const response = await axios.post(`http://localhost:3001/lessons`, formData, {
                headers: {
                    'auth-token': auth_token
                },
                validateStatus: () => true
            });

            if (response.status < 200 || response.status >= 300) {
                throw new Error(response.data?.message || 'Failed to add lesson.');
            }
            setSuccessMessage(`Lesson "${response.data.title}" added successfully!`);
            setLessons(prevLessons => [...prevLessons, response.data]);
            setNewLessonTitle('');
            setNewLessonFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleOnDragEnd = (result) => {
        if (!result.destination) return;
        const items = Array.from(lessons);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        setLessons(items);
    };

    const handleFileDrop = (e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            const allowedTypes = ['application/pdf', 'video/mp4', 'video/webm'];
            if (allowedTypes.includes(file.type)) {
                setNewLessonFile(file);
            } else {
                setError('Invalid file type. Please upload a PDF, MP4, or WebM file.');
            }
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const allowedTypes = ['application/pdf', 'video/mp4', 'video/webm'];
            if (allowedTypes.includes(file.type)) {
                setNewLessonFile(file);
            } else {
                setError('Invalid file type. Please upload a PDF, MP4, or WebM file.');
            }
        }
    };

    const handleEditLesson = (lesson) => {
        setEditingLessonId(lesson._id);
        setEditedLessonTitle(lesson.title);
    };

    const handleCancelEdit = () => {
        setEditingLessonId(null);
        setEditedLessonTitle('');
    };

    const handleSaveTitle = async (lessonId) => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        if (!auth_token) {
            setError('Auth token not found');
            setLoading(false);
            return;
        }

        try {
            await axios.put(
                `http://localhost:3001/lessons/${courseId}/${lessonId}`,
                { title: editedLessonTitle },
                { headers: { 'auth-token': auth_token } }
            );

            setLessons(lessons.map(lesson =>
                lesson._id === lessonId ? { ...lesson, title: editedLessonTitle } : lesson
            ));

            setEditingLessonId(null);
            setEditedLessonTitle('');
            setSuccessMessage('Lesson title updated successfully!');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to update lesson title.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteLessonModal = (lesson) => {
        setLessonToDelete(lesson);
        setShowDeleteLessonModal(true);
    };

    const handleCloseDeleteLessonModal = () => {
        setShowDeleteLessonModal(false);
        setLessonToDelete(null);
    };

    const handleConfirmDeleteLesson = async () => {
        if (!lessonToDelete) return;
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        handleCloseDeleteLessonModal();

        if (!auth_token) {
            setError('Auth token not found');
            setLoading(false);
            return;
        }

        try {
            await axios.delete(`http://localhost:3001/lessons/${courseId}/${lessonToDelete._id}`, {
                headers: { 'auth-token': auth_token }
            });

            setLessons(lessons.filter(lesson => lesson._id !== lessonToDelete._id));
            setSuccessMessage('Lesson deleted successfully!');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to delete lesson.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteCourseModal = () => {
        setShowDeleteCourseModal(true);
    };

    const handleCloseDeleteCourseModal = () => {
        setShowDeleteCourseModal(false);
    };

    const handleConfirmDeleteCourse = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        handleCloseDeleteCourseModal();

        if (!auth_token) {
            setError('Auth token not found');
            setLoading(false);
            return;
        }

        try {
            await axios.delete(`http://localhost:3001/courses/deletecourse/${courseId}`, {
                headers: { 'auth-token': auth_token }
            });

            setSuccessMessage('Course deleted successfully!');
            setTimeout(() => {
                window.location.href = '/';
            }, 2000);

        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to delete course.');
            setLoading(false);
        }
    };


    if (loading && !showDeleteCourseModal && !showDeleteLessonModal) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="bg-gray-100 min-h-screen p-8 flex items-center justify-center font-sans">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-5xl">
                <h1 className="text-4xl font-extrabold text-gray-800 mb-6 text-center">
                    Manage Course
                </h1>

                {loading && (
                    <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-4 rounded-md">
                        <p className="font-bold">Processing...</p>
                        <p>Please wait while your request is being processed.</p>
                    </div>
                )}
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-md">
                        <p className="font-bold">Error:</p>
                        <p>{error}</p>
                    </div>
                )}
                {successMessage && (
                    <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md">
                        <p className="font-bold">Success!</p>
                        <p>{successMessage}</p>
                    </div>
                )}

                <form onSubmit={handleSaveChanges} className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-semibold text-gray-700">Course Published</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                name="is_published"
                                checked={courseData.is_published}
                                onChange={handlePublishToggle}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="title" className="text-gray-700 font-semibold mb-2">
                            Course Title
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={courseData.title}
                            onChange={handleCourseChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="e.g., Introduction to React"
                            required
                        />
                    </div>
                    <div className="flex flex-col">
                        <label htmlFor="description" className="text-gray-700 font-semibold mb-2">
                            Course Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={courseData.description}
                            onChange={handleCourseChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            rows="4"
                            placeholder="A brief overview of the course content."
                            required
                        ></textarea>
                    </div>
                    <div className="flex space-x-4">
                        <button
                            type="submit"
                            className="flex-grow bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out shadow-lg"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving Changes
                                </>
                            ) : (
                                'Save Changes'
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={handleOpenDeleteCourseModal}
                            className="flex-grow bg-red-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-700 transition duration-300 ease-in-out shadow-lg"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting Course
                                </>
                            ) : (
                                'Delete Course'
                            )}
                        </button>
                    </div>
                </form>

                <div className="border-t pt-8 mt-8 border-gray-200">
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">
                        Manage Lessons
                    </h2>

                    <div
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition duration-300 ${isDraggingOver ? 'bg-blue-50 border-blue-400' : 'bg-gray-50 border-gray-300'}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setIsDraggingOver(false); }}
                        onDrop={handleFileDrop}
                        onClick={() => fileInputRef.current.click()}
                    >
                        <p className="text-gray-500">
                            Drag and drop a PDF, MP4, or WebM file here, or click to browse.
                        </p>
                        <input
                            type="file"
                            accept="application/pdf, video/mp4, video/webm"
                            onChange={handleFileChange}
                            ref={fileInputRef}
                            className="hidden"
                        />
                    </div>

                    {newLessonFile && (
                        <form onSubmit={handleAddLesson} className="mt-4 flex items-end space-x-4">
                            <div className="flex-grow">
                                <label htmlFor="newLessonTitle" className="block text-sm font-medium text-gray-700">
                                    Lesson Title
                                </label>
                                <input
                                    type="text"
                                    id="newLessonTitle"
                                    value={newLessonTitle}
                                    onChange={(e) => setNewLessonTitle(e.target.value)}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={`Lesson ${lessons.length + 1}: ${newLessonFile.name}`}
                                    required
                                />
                            </div>
                            <div>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-300 ease-in-out"
                                    disabled={loading}
                                >
                                    Add Lesson
                                </button>
                            </div>
                        </form>
                    )}

                    <DragDropContext onDragEnd={handleOnDragEnd}>
                        <Droppable droppableId="lessons" isDropDisabled={false}>
                            {(provided) => (
                                <ul
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="mt-8 space-y-4 min-h-[50px]"
                                >
                                    {lessons.map((lesson, index) => (
                                        <Draggable
                                            key={lesson._id}
                                            draggableId={lesson._id.toString()}
                                            index={index}
                                        >
                                            {(provided) => (
                                                <li
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className="bg-gray-50 p-4 rounded-lg shadow-sm flex items-center justify-between cursor-grab"
                                                >
                                                    <div className="flex-grow flex items-center space-x-2">
                                                        {lesson.fileType === 'pdf' ? (
                                                            <FileText className="h-5 w-5 text-red-500" />
                                                        ) : (
                                                            <Video className="h-5 w-5 text-blue-500" />
                                                        )}
                                                        <span className="text-gray-500">{index + 1}.</span>
                                                        {editingLessonId === lesson._id ? (
                                                            <input
                                                                type="text"
                                                                value={editedLessonTitle}
                                                                onChange={(e) => setEditedLessonTitle(e.target.value)}
                                                                className="flex-grow p-1 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                            />
                                                        ) : (
                                                            <span className="font-semibold text-gray-800">
                                                                {lesson.title}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        {editingLessonId === lesson._id ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleSaveTitle(lesson._id)}
                                                                    className="p-2 text-white bg-green-500 rounded-md hover:bg-green-600 transition duration-300"
                                                                    disabled={loading}
                                                                >
                                                                    <Save className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={handleCancelEdit}
                                                                    className="p-2 text-white bg-gray-500 rounded-md hover:bg-gray-600 transition duration-300"
                                                                    disabled={loading}
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleEditLesson(lesson)}
                                                                    className="p-2 text-gray-500 hover:text-blue-600 transition duration-300"
                                                                    disabled={loading}
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleOpenDeleteLessonModal(lesson)}
                                                                    className="p-2 text-red-500 hover:text-red-700 transition duration-300"
                                                                    disabled={loading}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </li>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </ul>
                            )}
                        </Droppable>
                    </DragDropContext>
                </div>
            </div>

            {showDeleteCourseModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300">
                    <div className="bg-white rounded-lg p-8 shadow-2xl max-w-md w-full mx-4 transform transition-transform duration-300 scale-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">
                                Confirm Deletion
                            </h3>
                            <button onClick={handleCloseDeleteCourseModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this course? This action is permanent and cannot be undone.
                        </p>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={handleCloseDeleteCourseModal}
                                className="px-6 py-2 rounded-lg text-gray-700 border border-gray-300 hover:bg-gray-100 transition duration-300"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDeleteCourse}
                                className="px-6 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition duration-300"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin h-5 w-5" />
                                ) : (
                                    'Delete'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteLessonModal && lessonToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300">
                    <div className="bg-white rounded-lg p-8 shadow-2xl max-w-md w-full mx-4 transform transition-transform duration-300 scale-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">
                                Confirm Deletion
                            </h3>
                            <button onClick={handleCloseDeleteLessonModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete the lesson <span className="font-semibold">"{lessonToDelete.title}"</span>? This action is permanent and cannot be undone.
                        </p>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={handleCloseDeleteLessonModal}
                                className="px-6 py-2 rounded-lg text-gray-700 border border-gray-300 hover:bg-gray-100 transition duration-300"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDeleteLesson}
                                className="px-6 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition duration-300"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin h-5 w-5" />
                                ) : (
                                    'Delete'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageCourse;