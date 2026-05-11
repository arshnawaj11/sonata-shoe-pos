function Sidebar({ activePage, setActivePage }) {
  const menus = [
    "Dashboard",
    "POS",
    "Products",
    "Inventory",
    "Customers",
    "Reports",
    "Settings",
  ];

  return (
    <aside className="w-64 min-h-screen bg-[#111827] border-r border-gray-800 p-5">
      <h1 className="text-2xl font-bold text-cyan-400 mb-10">
        Sonata POS
      </h1>

      <div className="space-y-3">
        {menus.map((menu) => (
          <button
            key={menu}
            onClick={() => setActivePage(menu)}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${
              activePage === menu
                ? "bg-cyan-500 text-white"
                : "text-gray-300 hover:bg-gray-800"
            }`}
          >
            {menu}
          </button>
        ))}
      </div>
    </aside>
  );
}

export default Sidebar;