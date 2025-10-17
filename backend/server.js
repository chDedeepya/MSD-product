const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 3000;
const dataFile = path.join(__dirname, "products.json");

app.use(cors());
app.use(express.json());

function readProducts() {
  try {
    if (!fs.existsSync(dataFile)) {
      fs.writeFileSync(dataFile, "[]");
    }
    const data = fs.readFileSync(dataFile, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading products:", err);
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(dataFile, JSON.stringify(products, null, 2));
}

app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter((p) => p.inStock === true);
  res.json(inStockProducts);
});

app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || typeof price !== "number" || typeof inStock !== "boolean") {
    return res.status(400).json({ error: "Invalid input data." });
  }

  const products = readProducts();
  const newId = products.length > 0 ? products[products.length - 1].id + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;
  const products = readProducts();

  const productIndex = products.findIndex((p) => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  const updatedProduct = { ...products[productIndex] };
  if (name !== undefined) updatedProduct.name = name;
  if (price !== undefined) updatedProduct.price = price;
  if (inStock !== undefined) updatedProduct.inStock = inStock;

  products[productIndex] = updatedProduct;
  writeProducts(products);

  res.json(updatedProduct);
});

app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const products = readProducts();

  const productIndex = products.findIndex((p) => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  products.splice(productIndex, 1);
  writeProducts(products);

  res.json({ message: `Product with id ${id} deleted successfully.` });
});

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
