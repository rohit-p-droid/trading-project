import { lazy } from "react";
import { LazyComponent } from "../components";
import UserLayout from "../layouts/UserLayout";

const UserDashboard = lazy(() =>
    import("../pages").then(module => ({ default: module.UserDashboard }))
);
const StockResearch = lazy(() =>
    import("../pages").then(module => ({ default: module.StockResearch }))
);

export const userRoutes = [
    {
        path: "trader",
        element: <UserLayout />,
        children: [
            {
                path: "",
                element: (
                    <LazyComponent>
                        <UserDashboard />
                    </LazyComponent>
                )
            },
            {
                path: "stock-research",
                element: (
                    <LazyComponent>
                        <StockResearch />
                    </LazyComponent>
                )
            },

        ]
    },
]