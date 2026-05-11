function Topbar({ title }) {
  return (
    <header className="h-20 bg-[#111827] border-b border-gray-800 flex items-center justify-between px-8">
      <h2 className="text-white text-2xl font-bold">{title}</h2>

      <div className="flex items-center gap-4">
        <span className="text-gray-300">Admin</span>
        <div className="w-10 h-10 rounded-full bg-cyan-500"></div>
      </div>
    </header>
  );
}

export default Topbar;