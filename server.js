const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Connexion MongoDB
mongoose.connect("mongodb://localhost:27017/productsDB");

// Schéma produit
const productSchema = new mongoose.Schema({
  title: String,
  description: String,
  imageUrl: String,
  createdAt: { type: Date, default: Date.now }
});
const Product = mongoose.model("Product", productSchema);


// configuration pour pouvoir stocker nos images en local
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // dossier local
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nom unique
  }
});
const upload = multer({ storage });

 

// route pour ajouter un produit
app.post("/products", upload.single("image"), async (req, res) => {
  try {
    const { title, description } = req.body;

    const newProduct = new Product({
      title,
      description,
      imageUrl: `/uploads/${req.file.filename}` // chemin local
    });
    await newProduct.save();

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// route permettant d'afficher tous les produits
app.get("/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});


// route permettant d'afficher un produit spécifique grace à son id
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: "Produit introuvable" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// route pour supprimer un produit
app.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (product) {
      res.json({ message: "Produit supprimé" });
    } else {
      res.status(404).json({ error: "Produit introuvable" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Servir les fichiers statiques (images)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/produits", express.static(path.join(__dirname, "public")));
app.listen(3000, () => console.log("API démarrée sur http://localhost:3000"));
