import App from "../App";
import { lazy } from "react";
import { userRoutes } from "./userRoutes";
import { LazyComponent } from "../components";

const Homepage = lazy(
    () => import("../pages").then(module => ({ default: module.Homepage }))
);
const Login = lazy(
    () => import("../pages").then(module => ({ default: module.Login }))
);
const Register = lazy(
    () => import("../pages").then(module => ({ default: module.Register }))
);
const ChartPage = lazy(
    () => import("../pages").then(module => ({ default: module.ChartPage }))
);

export const router = {
    path: "/",
    element: <App />,
    children: [
        {
            path: "",
            element: (
                <LazyComponent>
                    <Homepage />
                </LazyComponent>
            )
        },
        {
            path: "register",
            element: (
                <LazyComponent>
                    <Register />
                </LazyComponent>
            )
        },
        {
            path: "login",
            element: (
                <LazyComponent>
                    <Login />
                </LazyComponent>
            )
        },
        {
            path: "charts",
            element: (
                <LazyComponent>
                    <ChartPage />
                </LazyComponent>
            )
        },
        ...userRoutes,
    ]
}