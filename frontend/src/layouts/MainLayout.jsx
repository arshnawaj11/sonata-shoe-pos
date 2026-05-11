import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function MainLayout({ children, activePage, setActivePage }) {
  return (
    <div className="flex bg-[#0f172a] min-h-screen">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex-1">
        <Topbar title={activePage} />
        {children}
      </div>
    </div>
  );
}

export default MainLayout;