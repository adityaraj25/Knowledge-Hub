import React, { useState } from 'react';
import { User, Mail, Lock, Book, Users, Compass, ArrowRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';

const App = () => {
    const navigate = useNavigate();
    const { setUser } = useUser();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        accountType: 'learner', // Default to 'learner'
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            axios.post('http://localhost:3001/users/signup', formData)
            .then(res => {
                if(res.status === 201) {
                    setMessage('Sign up successful! Redirecting to login...');
                    localStorage.setItem('auth-token', res.headers.get('auth-token'));
                    setUser({
                        isLoggedIn: true,
                        userId: res.data.id,
                        accountType: res.data.accountType,
                        firstName: res.data.firstName,
                        lastName: res.data.lastName
                    });
                    setTimeout(() => {
                        navigate('/');
                    }, 1500);
                }
            })
            .catch(() => {
                setLoading(false);
                setMessage('Sign up failed. Please try again.');
            });
        } catch (error) {
            setLoading(false);
            setMessage('An error occurred. Please try again later.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-sans">
            <main className="container mx-auto flex-grow flex items-center justify-center py-12 px-4">
                <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 max-w-lg w-full transition-transform transform hover:scale-105">
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Create Your Account</h2>
                    <p className="text-center text-gray-500 mb-8">Choose your path and start your journey.</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                    </div>
                                    <input
                                        id="firstName"
                                        name="firstName"
                                        type="text"
                                        required
                                        className="py-2 pl-10 pr-3 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                    </div>
                                    <input
                                        id="lastName"
                                        name="lastName"
                                        type="text"
                                        required
                                        className="py-2 pl-10 pr-3 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="py-2 pl-10 pr-3 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    minLength="5"
                                    className="py-2 pl-10 pr-3 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="accountType" className="block text-sm font-medium text-gray-700 mb-2">Account Type</label>
                            <div className="flex space-x-4">
                                <label className="flex items-center space-x-2 cursor-pointer p-4 bg-gray-100 rounded-lg shadow-sm w-full transition-colors duration-200 ease-in-out hover:bg-gray-200">
                                    <input
                                        type="radio"
                                        name="accountType"
                                        value="learner"
                                        checked={formData.accountType === 'learner'}
                                        onChange={handleChange}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                    />
                                    <div className="flex items-center space-x-2">
                                        <Book className="h-6 w-6 text-blue-600" />
                                        <span className="font-semibold text-gray-800">Learner</span>
                                    </div>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer p-4 bg-gray-100 rounded-lg shadow-sm w-full transition-colors duration-200 ease-in-out hover:bg-gray-200">
                                    <input
                                        type="radio"
                                        name="accountType"
                                        value="creator"
                                        checked={formData.accountType === 'creator'}
                                        onChange={handleChange}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                    />
                                    <div className="flex items-center space-x-2">
                                        <Users className="h-6 w-6 text-blue-600" />
                                        <span className="font-semibold text-gray-800">Creator</span>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:scale-105"
                            disabled={loading}
                        >
                            {loading ?
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing Up...
                                </> : 'Sign Up'
                            }
                        </button>
                        {message && (
                            <p className="mt-2 text-center text-sm font-medium" style={{ color: message.includes('successful') ? 'green' : 'red' }}>
                                {message}
                            </p>
                        )}
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-600">
                        Already have an account? <a href="#" className="font-medium text-blue-600 hover:text-blue-500">Log in here</a>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
