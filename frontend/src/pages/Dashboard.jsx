function Dashboard() {
  const cards = [
    { title: "Today's Sales", value: "Rs. 25,000" },
    { title: "Orders", value: "18" },
    { title: "Products", value: "240" },
    { title: "Low Stock", value: "5", danger: true },
  ];

  return (
    <main className="p-8 bg-[#0f172a] min-h-screen">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.title} className="bg-[#1e293b] p-6 rounded-2xl">
            <p className="text-gray-400 text-sm">{card.title}</p>
            <h1
              className={`text-3xl font-bold mt-2 ${
                card.danger ? "text-red-400" : "text-white"
              }`}
            >
              {card.value}
            </h1>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Dashboard;