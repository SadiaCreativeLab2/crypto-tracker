const API_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false&price_change_percentage=24h";

const grid = document.getElementById("grid");
const searchInput = document.getElementById("search");
const refreshBtn = document.getElementById("refresh");
const errorBox = document.getElementById("error");
const loader = document.getElementById("loader");
const emptyMsg = document.getElementById("empty");
const updated = document.getElementById("updated");

let coins = []; // fetched once, then filtered locally (no extra API calls while typing)

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 6 });
const compact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });

async function loadCoins() {
  loader.hidden = false;
  errorBox.hidden = true;
  try {
    const res = await fetch(API_URL);
    if (res.status === 429) throw new Error("Too many requests to CoinGecko. Wait a minute and press Refresh.");
    if (!res.ok) throw new Error("Could not load market data. Please try again.");
    coins = await res.json();
    updated.textContent = `Updated ${new Date().toLocaleTimeString()}`;
    renderCoins();
  } catch (err) {
    errorBox.textContent = err instanceof TypeError ? "Network error. Check your internet connection." : err.message;
    errorBox.hidden = false;
  } finally {
    loader.hidden = true;
  }
}

function renderCoins() {
  const q = searchInput.value.trim().toLowerCase();
  const list = coins.filter((c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q));
  emptyMsg.hidden = list.length > 0 || coins.length === 0;
  grid.innerHTML = list
    .map((c) => {
      const ch = c.price_change_percentage_24h ?? 0;
      const cls = ch >= 0 ? "up" : "down";
      return `<article class="card">
        <div class="coin"><img src="${c.image}" alt="${c.name} logo"><div><strong>${c.name}</strong><br><small>${c.symbol}</small></div></div>
        <div class="price">${usd.format(c.current_price)}</div>
        <div class="change ${cls}">${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch).toFixed(2)}% (24h)</div>
        <div class="meta"><span>Market cap</span><span>${compact.format(c.market_cap)}</span></div>
      </article>`;
    })
    .join("");
}

searchInput.addEventListener("input", renderCoins); // filter only, no fetch
refreshBtn.addEventListener("click", loadCoins);
loadCoins();
setInterval(loadCoins, 60000); // auto-refresh every 60s
