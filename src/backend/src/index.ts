import app from "./app";

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 51390;
const host = process.env.HOST || "0.0.0.0";

app.listen(port, host, () => {
  console.log(`Hoppe.home Handwerker Portal Backend läuft auf http://${host}:${port}`);
});
