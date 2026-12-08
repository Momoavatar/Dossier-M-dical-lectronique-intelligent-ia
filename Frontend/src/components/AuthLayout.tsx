import loginImage from '../assets/login.jpeg'
import yasLogo from '../assets/Yas Logo 2024.png';

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden ">
      <div className="w-1/2 h-full relative hidden lg:block">
        <img
          src={loginImage}
          alt="Login visual"
          className="object-cover w-full h-full"
        />
      </div>

      <div
        className="w-1/2 flex items-center justify-center max-md:w-screen bg-gradient-to-r from-[#FFD700] via-[#FFF8DC] to-[#FFD700] relative"
        style={{
          background: "linear-gradient(to right, #FFD700, #FFF8DC, #FFD700)",
        }}
      >
        <img
          src={yasLogo}
          alt="Yas Logo"
          style={{
            position: 'absolute',
            top: 20,
            right: 24,
            width: 64,
            height: 'auto',
            opacity: 0.85,
            zIndex: 10,
          }}
        />
        {children}
        <footer className="fixed content-end bottom-4 text-xs text-yellow-700">
          &copy; {new Date().getFullYear()} Yas Senegal. Tous droits réservés.
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
