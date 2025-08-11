import { useState, useEffect, useCallback } from 'react';
import { Book, Search, UserCircle, XCircle, Loader2 } from 'lucide-react';
import InfiniteScroll from 'react-infinite-scroll-component';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3001/courses';

const Courses = () => {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchCourses = useCallback(async (currentPage, currentSearchTerm) => {
        try {
            const url = `${API_URL}?page=${currentPage}&limit=${limit}&search=${currentSearchTerm}`;
            const response = await axios.get(url);
            
            const fetchedCourses = response.data.courses;

            if (fetchedCourses.length > 0) {
                if (currentPage === 1) {
                    setCourses(fetchedCourses);
                } else {
                    setCourses(prevCourses => [...prevCourses, ...fetchedCourses]);
                }
                setHasMore(fetchedCourses.length === limit);
            } else {
                setHasMore(false);
                if (currentPage === 1) {
                    setCourses([]);
                }
            }

            setError(null);
        } catch (err) {
            console.error('Failed to fetch courses:', err);
            setError('Could not fetch courses. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        setPage(1);
        setHasMore(true);
        setIsLoading(true);
        const timeoutId = setTimeout(() => {
            fetchCourses(1, searchTerm);
        }, 500);
        
        return () => clearTimeout(timeoutId);
    }, [searchTerm, fetchCourses]);

    const fetchMoreData = () => {
        if (hasMore && !isLoading) {
            const nextPage = page + 1;
            fetchCourses(nextPage, searchTerm);
            setPage(nextPage);
        }
    };

    const allCategories = ['All', ...new Set(courses.map(course => course.category))];

    const filteredCourses = selectedCategory === 'All'
        ? courses
        : courses.filter(course => course.category === selectedCategory);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCategoryChange = (e) => {
        setSelectedCategory(e.target.value);
    };

    const handleCourseClick = (courseId) => {
        navigate(`/course/${courseId}`)
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <main className="container mx-auto py-12 px-4 md:px-8 lg:px-16">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-2">Explore Our Courses</h1>
                    <p className="text-lg text-gray-600">Find the perfect course to kickstart your learning journey.</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-8 max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative flex-1 w-full">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search for courses..."
                                className="w-full py-2 pl-10 pr-4 rounded-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={searchTerm}
                                onChange={handleSearchChange}
                            />
                        </div>
                        <div className="w-full md:w-auto">
                            <select
                                className="w-full py-2 px-4 rounded-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={selectedCategory}
                                onChange={handleCategoryChange}
                            >
                                {allCategories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {isLoading && courses.length === 0 && (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                    </div>
                )}
                {error && (
                    <div className="flex items-center justify-center p-4 bg-red-100 text-red-700 rounded-lg max-w-2xl mx-auto my-8">
                        <XCircle className="h-6 w-6 mr-3" />
                        <p className="text-lg">{error}</p>
                    </div>
                )}
                {!isLoading && !error && courses.length === 0 && (
                    <p className="text-center text-lg text-gray-500 col-span-full">No courses found matching your criteria.</p>
                )}

                {!error && (
                    <div 
                        id="scrollableDiv" 
                        className="max-w-4xl mx-auto overflow-y-auto max-h-[60vh] rounded-xl border border-gray-200 p-4"
                    >
                        <InfiniteScroll
                            dataLength={courses.length}
                            next={fetchMoreData}
                            hasMore={hasMore}
                            loader={
                                <div className="flex justify-center items-center h-16 w-16 flex-shrink-0 mx-auto my-4">
                                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                </div>
                            }
                            endMessage={
                                <p className="text-center py-4 text-gray-500 font-medium">
                                    You have seen all the available courses.
                                </p>
                            }
                            key={searchTerm}
                            scrollableTarget="scrollableDiv"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
                                {filteredCourses.length > 0 ? (
                                    filteredCourses.map(course => (
                                        <div
                                            key={course._id} // Use course._id as the key
                                            className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col justify-between transition-transform transform hover:scale-105 cursor-pointer"
                                            onClick={() => handleCourseClick(course._id)}
                                        >
                                            <div>
                                                <div className="flex items-center mb-4">
                                                    <Book className="w-10 h-10 text-gray-500 mr-3" />
                                                    <div>
                                                        <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                                                        <p className="text-sm text-blue-600 font-medium">{course.category}</p>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-500 mb-4">{course.description}</p>
                                            </div>
                                            <div className="flex items-center text-sm text-gray-700">
                                                <UserCircle className="w-5 h-5 mr-2" />
                                                <span>{course.creator}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-lg text-gray-500 col-span-full">No courses found in this category.</p>
                                )}
                            </div>
                        </InfiniteScroll>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Courses;
