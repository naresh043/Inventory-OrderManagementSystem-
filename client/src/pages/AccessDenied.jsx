import { Link } from "react-router-dom";

const AccessDenied = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 px-4 text-center">
      <i className="pi pi-lock text-5xl text-red-500 mb-4" />
      <h1 className="text-3xl font-semibold text-gray-800 mb-2">
        Access Denied
      </h1>
      <p className="text-gray-600 mb-6">
        You do not have permission to view this page.
      </p>
      <Link
        to="/"
        className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition"
      >
        Back to Dashboard
      </Link>
    </div>
  );
};

export default AccessDenied;
