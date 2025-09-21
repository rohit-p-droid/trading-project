import { Link } from "react-router-dom";
import config from "../../config";

const HomeNavbar = () => {
  return (
    <header className="flex justify-between items-center px-8 py-4 bg-white shadow">
      <Link to="/" className="text-2xl font-bold text-blue-600">{config.APP_NAME}</Link>
      <nav className="hidden md:flex space-x-6">
        <a href="#features" className="hover:text-blue-600">Features</a>
        <Link to="/charts" className="hover:text-blue-600">Charts</Link>
        <a href="#pricing" className="hover:text-blue-600">Pricing</a>
        <a href="#about" className="hover:text-blue-600">About</a>
      </nav>
      <a
        href="#"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Get Started
      </a>
    </header>
  );
};

export default HomeNavbar;
