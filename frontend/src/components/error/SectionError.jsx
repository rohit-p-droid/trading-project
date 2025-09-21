import { AlertCircle } from "lucide-react";

export default function SectionError({ message = "Something went wrong" }) {
    return (
        <div className="flex flex-col items-center justify-center py-6">
            <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
            <p className="text-sm text-red-600 font-medium">{message}</p>

        </div>
    );
}
