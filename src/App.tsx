import "./App.css";

export function App() {
  return (
    <div className="app">
      <header className="appHeader">
        <h1>overture-deck</h1>
        <p className="subtitle">Headless presentation engine (MVP scaffold)</p>
      </header>

      <main className="card">
        <h2>Deck demo</h2>
        <p>
          Project scaffold is live. Next PRDs will add the core{" "}
          <code>Deck</code> and <code>Slide</code> primitives.
        </p>
      </main>
    </div>
  );
}
