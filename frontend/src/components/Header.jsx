import { Compass, UserCircle } from 'lucide-react';
import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const Header = () => {
    const navigate = useNavigate();
    const { user, setUser } = useUser();

    const logoutHandler = useCallback(() => {
        localStorage.removeItem('auth-token');
        setUser({
            isLoggedIn: false,
            accountType: null,
            firstName: null,
            lastName: null
        });
        navigate('/');
    }, []);

    return (
        <nav className="bg-white shadow-sm p-4 sticky top-0 z-50 w-full">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/">
                    <div className="flex items-center">
                        <Compass className="w-8 h-8 text-blue-600 mr-2" />
                        <span className="text-2xl font-bold text-gray-900">Knowledge Hub</span>
                    </div>
                </Link>
                <div className="flex items-center gap-4">
                    {user?.isLoggedIn ? (
                        <div className="flex items-center gap-2">
                            <UserCircle className="w-8 h-8 text-gray-500" />
                            <span className="font-semibold text-gray-800 hidden sm:inline">{user.firstName}</span>
                            <button className="ml-2 bg-red-500 text-white font-semibold py-2 px-4 rounded-full hover:bg-red-600 transition-colors" onClick={logoutHandler}>Logout</button>
                        </div>
                    ) : (
                        <>
                            <Link className="text-gray-700 hover:text-blue-600 font-semibold transition-colors" to="/login">Login</Link>
                            <Link className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-full transition-colors" to="/signup">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Header;
