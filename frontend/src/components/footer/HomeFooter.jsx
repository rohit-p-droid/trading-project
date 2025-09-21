import config from "../../config";

const Footer = () => {
  return (
    <footer className="px-8 md:px-16 py-10 bg-gray-900 text-gray-400">
      <div className="flex flex-col md:flex-row justify-between items-center">
        <p>© 2025 {config.APP_NAME}. All rights reserved.</p>
        <div className="flex space-x-6 mt-4 md:mt-0">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
