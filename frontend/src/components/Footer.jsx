import { Compass, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white py-12 px-4 font-sans">
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="flex flex-col items-start">
                    <div className="flex items-center mb-4">
                        <Compass className="w-8 h-8 text-blue-400 mr-2" />
                        <span className="text-2xl font-bold text-white">Knowledge Hub</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">
                        Your journey to knowledge starts here. Discover, learn, and grow with our wide range of courses.
                    </p>
                    <div className="flex space-x-4">
                        <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                            <Facebook className="h-6 w-6" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                            <Twitter className="h-6 w-6" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                            <Instagram className="h-6 w-6" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                            <Linkedin className="h-6 w-6" />
                        </a>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Quick Links</h3>
                    <ul className="space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">About Us</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Our Team</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Careers</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Blog</a></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Courses</h3>
                    <ul className="space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">All Courses</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Programming</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Data Science</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">Marketing</a></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Contact</h3>
                    <ul className="space-y-2 text-gray-400">
                        <li>Email: <a href="mailto:info@knowledgehub.com" className="hover:text-blue-400 transition-colors">info@knowledgehub.com</a></li>
                        <li>Phone: <a href="tel:+1234567890" className="hover:text-blue-400 transition-colors">+1 (234) 567-890</a></li>
                        <li>Address: 123 Learning Lane, Knowledge City, 54321</li>
                    </ul>
                </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-500 text-sm">
                &copy; {new Date().getFullYear()} Knowledge Hub. All Rights Reserved.
            </div>
        </footer>
    );
};

export default Footer;
