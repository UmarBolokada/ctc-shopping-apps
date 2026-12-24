import Link from "next/link";

const stats = [
  { label: "Total sales", value: "Le 8,420", change: "+12.8%", icon: "" },
  { label: "Orders", value: "128", change: "+8.2%", icon: "▤" },
  { label: "Products", value: "24", change: "In catalogue", icon: "◇" },
  { label: "To fulfil", value: "7", change: "Needs attention", icon: "◷" },
];
const orders = [
  {
    id: "#CTC-00418",
    customer: "Aminata K.",
    item: "Golden Hour Eau de Parfum",
    total: "Le 280",
    status: "Processing",
  },
  {
    id: "#CTC-00417",
    customer: "Sarah B.",
    item: "Everyday Glow Set",
    total: "Le 190",
    status: "Pending",
  },
  {
    id: "#CTC-00416",
    customer: "Fatmata J.",
    item: "Midnight Luxe",
    total: "Le 350",
    status: "Ready for delivery",
  },
  {
    id: "#CTC-00415",
    customer: "Mariama T.",
    item: "Velvet Bloom",
    total: "Le 240",
    status: "Delivered",
  },
];
export default function Dashboard() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandIcon">ctc</span>
          <span>
            <b>cute things</b>
            <small>COLLECTION</small>
          </span>
        </div>
        <div className="storeLabel">STORE MANAGEMENT</div>
        <nav>
          <a className="active" href="#">
            ▦ &nbsp; Overview
          </a>
          <a href="#orders">
            ▤ &nbsp; Orders <span className="navCount">7</span>
          </a>
          <a href="#products">◇ &nbsp; Products</a>
          <a href="#customers">♙ &nbsp; Customers</a>
          <Link href="/promotional-slides">✦ &nbsp; Promotional slides</Link>
          <a href="#payments">◎ &nbsp; Payments</a>
        </nav>
        <div className="sidebarBottom">
          <div className="avatar">CT</div>
          <div>
            <b>CTC Admin</b>
            <small>Store administrator</small>
          </div>
          <span className="dots">···</span>
        </div>
      </aside>
      <section className="main">
        <header className="topbar">
          <div>
            <div className="crumb">
              Store / <b>Overview</b>
            </div>
            <h1>
              Good afternoon <span> </span>
            </h1>
            <p>Here’s what’s happening with your store today.</p>
          </div>
          <div className="topActions">
            <button className="outline">↗ View storefront</button>
            <button className="primary">＋ Add product</button>
            <div className="profile">U</div>
          </div>
        </header>
        <div className="welcome">
          <div>
            <div className="welcomeEyebrow">YOUR STORE AT A GLANCE</div>
            <h2>Small things. Lovely moments.</h2>
            <p>Keep your collection fresh and your customers smiling.</p>
          </div>
          <div className="welcomeArt">
            <span>✧</span>
            <div className="perfume">CTC</div>
            <span>✦</span>
          </div>
        </div>
        <div className="stats">
          {stats.map((s) => (
            <article className="stat" key={s.label}>
              <div className="statTop">
                <span>{s.label}</span>
                <i>{s.icon}</i>
              </div>
              <strong>{s.value}</strong>
              <small>{s.change}</small>
            </article>
          ))}
        </div>
        <div className="contentGrid">
          <section className="panel orders" id="orders">
            <div className="panelHead">
              <div>
                <h3>Recent orders</h3>
                <p>Keep track of your latest purchases.</p>
              </div>
              <button className="textButton">View all ↗</button>
            </div>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>ITEM</th>
                    <th>TOTAL</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="orderId">{o.id}</td>
                      <td>{o.customer}</td>
                      <td>{o.item}</td>
                      <td>{o.total}</td>
                      <td>
                        <span
                          className={
                            "status " +
                            o.status.toLowerCase().replaceAll(" ", "-")
                          }
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel inventory" id="products">
            <div className="panelHead">
              <div>
                <h3>Inventory snapshot</h3>
                <p>Quick look at stock levels.</p>
              </div>
              <button className="textButton">Manage ↗</button>
            </div>
            {[
              {
                name: "Golden Hour",
                category: "Fragrance",
                units: 18,
                width: "78%",
                color: "peach",
                icon: "✧",
              },
              {
                name: "Velvet Bloom",
                category: "Fragrance",
                units: 12,
                width: "48%",
                color: "lilac",
                icon: "✿",
              },
              {
                name: "Everyday Glow Set",
                category: "Gift sets",
                units: 9,
                width: "28%",
                color: "green",
                icon: "♡",
              },
            ].map((p) => (
              <div className="stockItem" key={p.name}>
                <div className={"stockIcon " + p.color}>{p.icon}</div>
                <div className="stockText">
                  <b>{p.name}</b>
                  <small>{p.category}</small>
                  <div className="stockBar">
                    <span style={{ width: p.width }} />
                  </div>
                </div>
                <strong>
                  {p.units} <small>units</small>
                </strong>
              </div>
            ))}
            <div className="inventoryNote">
               &nbsp; Stock figures shown are sample data.
            </div>
          </section>
        </div>
        <footer>
          © 2026 Cute Things Collection{" "}
          <span>Made with care by Mindsfor Tech</span>
        </footer>
      </section>
    </main>
  );
}
