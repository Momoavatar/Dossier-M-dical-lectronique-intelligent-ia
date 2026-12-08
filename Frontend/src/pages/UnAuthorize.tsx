const UnAuthorize = () => {
  return (
    <>
      <div className="min-h-screen bg-blue-500 flex flex-col items-center justify-center">
        <h1 className="text-yellow-300 text-6xl font-bold mb-4">401</h1>
        <p className="text-yellow-300 text-2xl">UnAuthorize</p>
        <a
          className="text-yellow-300 text-sm hover:underline hover:cursor-pointer"
          onClick={()=> window.history.back()}
        >
          Retourner à l'acceuil
        </a>
      </div>
    </>
  );
};

export default UnAuthorize;
