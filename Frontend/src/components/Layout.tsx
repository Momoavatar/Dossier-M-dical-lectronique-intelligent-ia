import Sidebar from "../components/Sidebar"
import Footer from "./Footer";

const Layout = ({children} : {children: React.ReactNode})=>{
    return (
         <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 p-4 bg-gray-200 min-h-screen h-screen overflow-y-auto">
                {children}
                <Footer/>
            </div>
        </div>
    )
}

export default Layout;