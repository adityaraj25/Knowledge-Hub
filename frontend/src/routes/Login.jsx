import { useState } from 'react';
import { Mail, Lock, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const Login = () => {
    const navigate = useNavigate();
    const { setUser } = useUser();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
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
            axios.post('http://localhost:3001/users/login', formData)
            .then(res => {
                if (res.status === 200) {
                    setMessage('Login successful! Redirecting to home...');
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
            }).catch(() => {
                setLoading(false);
                setMessage('Login failed. Please check your credentials.');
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
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Login to Your Account</h2>
                    <p className="text-center text-gray-500 mb-8">Welcome back! Please enter your details.</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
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
                                    autoComplete="current-password"
                                    required
                                    minLength="5"
                                    className="py-2 pl-10 pr-3 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:hover:scale-100 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Logging In...
                                </>
                            ) : (
                                'Login'
                            )}
                        </button>
                        {message && (
                            <p className="mt-2 text-center text-sm font-medium" style={{ color: message.includes('successful') ? 'green' : 'red' }}>
                                {message}
                            </p>
                        )}
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-600">
                        Don't have an account? <a href="#" className="font-medium text-blue-600 hover:text-blue-500">Sign up here</a>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Login;
