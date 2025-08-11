import axios from 'axios';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const App = () => {
    const navigate = useNavigate();
    const auth_token = localStorage.getItem('auth-token');
    const [courseData, setCourseData] = useState({
        title: '',
        description: '',
        category: '',
        tags: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const categories = ['Programming', 'Design', 'Marketing', 'Business', 'Photography'];

    const handleCourseChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        const tagsArray = courseData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);

        if(auth_token) {
            const courseRequestBody = { ...courseData, tags: tagsArray };
            axios.post('http://localhost:3001/courses/addcourse', courseRequestBody, {
                headers: {
                    'auth-token': auth_token
                }
            }).then(res => {
                if(res.status === 201) {
                    setSuccessMessage(`Course "${res.data.title}" created successfully! Now add lessons.`);
                    setTimeout(() => {
                        navigate(`/manage-course/${res.data.courseId}`)
                    }, 1500);
                } else {
                    setError('Failed to create course');
                    setLoading(false);
                }
            }).catch(err => {
                console.error(err.message);
                setError('Failed to create course');
                setLoading(false);
            });
        } else {
            setError('Failed to create course');
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-100 min-h-screen p-8 flex items-center justify-center font-sans">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-4xl">
                <h1 className="text-4xl font-extrabold text-gray-800 mb-6 text-center">
                    Create a New Course
                </h1>

                {loading && !successMessage && (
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

                <form onSubmit={handleAddCourse} className="space-y-6">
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
                    <div className="flex flex-col">
                        <label htmlFor="category" className="text-gray-700 font-semibold mb-2">
                            Category
                        </label>
                        <select
                            id="category"
                            name="category"
                            value={courseData.category}
                            onChange={handleCourseChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        >
                            <option value="" disabled>Select a category</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col">
                        <label htmlFor="tags" className="text-gray-700 font-semibold mb-2">
                            Tags (comma-separated)
                        </label>
                        <input
                            type="text"
                            id="tags"
                            name="tags"
                            value={courseData.tags}
                            onChange={handleCourseChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="e.g., react, javascript, frontend"
                        />
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out shadow-lg flex items-center justify-center"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Adding Course...
                            </>
                        ) : (
                            'Create Course'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default App;
