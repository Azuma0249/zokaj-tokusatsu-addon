const express = require("express");

const app = express();
const PORT = process.env.PORT || 7000;

const manifest = {
  id: "com.zokaj.tokusatsu",
  version: "1.0.0",
  name: "ZOKAJ Tokusatsu",
  description: "Katalog Tokusatsu dari ZOKAJ",
  resources: ["catalog"],
  types: ["series"],
  catalogs: [
    {
      type: "series",
      id: "kamen-rider",
      name: "Kamen Rider"
    },
    {
      type: "series",
      id: "super-sentai",
      name: "Super Sentai"
    }
  ],
  idPrefixes: ["zokaj"]
};

app.get("/manifest.json", (req, res) => {
  res.json(manifest);
});

app.get("/catalog/:type/:id.json", (req, res) => {
  res.json({
    metas: []
  });
});

app.listen(PORT, () => {
  console.log(`ZOKAJ Add-on running on port ${PORT}`);
});
