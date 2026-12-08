import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <>
      <div className="min-h-screen bg-blue-500 flex flex-col items-center justify-center">
        <h1 className="text-yellow-300 text-6xl font-bold mb-4">404</h1>
        <p className="text-yellow-300 text-2xl">Page Not Found</p>
        <Link
          to="/"
          className="text-black text-sm hover:text-yellow-300 hover:underline hover:cursor-pointer"
        >
          Retourner à l'acceuil
        </Link>
      </div>
    </>
  );
};

export default NotFound;
