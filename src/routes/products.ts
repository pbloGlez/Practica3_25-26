import { Router } from "express";
import { verifyToken, AuthRequest } from "../middleware/verifyToken";
import { getDb } from "../mongo";
import { Product } from "../types";

const router = Router();
const productsCollection = () => getDb().collection<Product>("products");

//Ruta de GET - /api/products (public)
router.get("/", async (_req, res) => {
  const products = await productsCollection().find().toArray();
  res.json(products);
});

//Ruta de POST - /api/products (protegida)
router.post("/", verifyToken, async (req: AuthRequest, res) => {
  try {
    const { name, description, price, stock } = req.body as {
      name: string;
      description?: string;
      price: number;
      stock: number;
    };

    if (!name || !price || !stock) {
      console.log("Error",name, price, stock);
      return res.status(400).json({ message: "Missing fields2" });
    }

    if (typeof name !== "string" || (description && typeof description !== "string")) {
      return res.status(400).json({ message: "Invalid field types" });
    }

    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({ message: "Price must be > 0" });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ message: "Stock must be >= 0" });
    }

    const result = await productsCollection().insertOne({
      name,
      description,
      price,
      stock,
      createdAt: new Date(),
    });

    const product = await productsCollection().findOne({
      _id: result.insertedId,
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(400).json(err);
  }
});

export default router;
