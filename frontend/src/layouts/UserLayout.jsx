import { Outlet } from "react-router-dom";
import { UserSidebar as Sidebar, UserHeader as Header } from "../components";

const UserLayout = () => {
    return (
        <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
            {/* Sidebar */}
            <Sidebar />

            {/* Main content area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <Header />

                {/* Child content */}
                <main className="flex-1 p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default UserLayout;
