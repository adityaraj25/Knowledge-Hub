import { Route, Routes } from 'react-router-dom';
import HomePage from './routes/HomePage';
import SignUp from './routes/SignUp';
import Login from './routes/Login';
import Courses from './routes/Courses';
import Header from './components/Header';
import { useEffect, useState } from 'react';
import Footer from './components/Footer';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import { useUser } from './contexts/UserContext';
import AddCourse from './routes/AddCourse';
import ManageCourse from './routes/ManageCourse';
import MyCourses from './routes/MyCourses';
import CoursePage from './routes/CoursePage';
import LessonPage from './routes/LessonPage';

function App() {
  const auth_token = localStorage.getItem('auth-token');

  const { user, setUser } = useUser();

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    return () => {
      if(auth_token) {
        axios.get('http://localhost:3001/users/getuser', {
          headers: {
            'auth-token': auth_token
          }
        }).then(res => {
          if(res.status === 200) {
            setUser({
              isLoggedIn: true,
              userId: res.data._id,
              accountType: res.data.accountType,
              firstName: res.data.firstName,
              lastName: res.data.lastName
            });
          }
          setIsLoading(false);
        }).catch(err => {
          console.log(err.message);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
    <Header />
    <Routes>
      <Route path='/' element={ <HomePage /> } />
      <Route path='/signup' element={ <SignUp /> } />
      <Route path='/login' element={ <Login /> } />
      <Route path='/courses' element={ <Courses /> } />
      <Route path='/course/:courseId' element={ <CoursePage /> } />
      <Route path='/lesson/:lessonId' element={ <LessonPage /> } />
      <Route path='/add-course' element={<AddCourse />} />
      <Route path="/manage-course/:courseId" element={<ManageCourse />} />
      <Route path='/my-courses' element={<MyCourses />} />
    </Routes>
    <Footer />
    </>
  );
}

export default App
