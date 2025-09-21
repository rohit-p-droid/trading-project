import { Suspense } from "react";
import { FullLoader } from "./";

export const LazyComponent = ({ children }) => {
    return (
        <Suspense fallback={<FullLoader />}>
            {children}
        </Suspense>
    )
}
