import { Router } from "express";
import { verifyToken, AuthRequest } from "../middleware/verifyToken";
import { getDb } from "../mongo";
import { Cart, Product } from "../types";
import { ObjectId } from "mongodb";

const router = Router();

const cartsCollection = () => getDb().collection<Cart>("carts");
const productsCollection = () => getDb().collection<Product>("products");

//Ruta de PUT - /api/cart/add
router.put("/add", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = new ObjectId((req.user as any).userId);
    const { productId, quantity } = req.body ?? {};

    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: "Missing fields" });
    }

    if (!ObjectId.isValid(productId)) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: "Quantity must be > 0" });
    }

    const product = await productsCollection().findOne({
      _id: new ObjectId(productId),
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await cartsCollection().findOne({ userId });

    if (!cart) {
      const newCart: Cart = {
        userId,
        items: [
          {
            productId: new ObjectId(productId),
            quantity,
          },
        ],
      };

      await cartsCollection().insertOne(newCart);

      return res.status(200).json(newCart);
    }

    const existingItem = cart.items.find(
      (i) => i.productId.toString() === productId
    );

    const newTotal = (existingItem?.quantity ?? 0) + quantity;

    if (newTotal > product.stock) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    if (existingItem) {
      existingItem.quantity = newTotal;
    } else {
      cart.items.push({
        productId: new ObjectId(productId),
        quantity,
      });
    }

    await cartsCollection().updateOne({ userId }, { $set: { items: cart.items } });

    const updatedCart = await cartsCollection().findOne({ userId });

    res.status(200).json(updatedCart);
  } catch (err) {
    res.status(400).json(err);
  }
});

// Ruta de GET - /api/cart
router.get("/", verifyToken, async (req: AuthRequest, res) => {
  const userId = new ObjectId((req.user as any).userId);

  const cart = await cartsCollection().findOne({ userId });

  // Si no hay carrito, devolvemos vacío
  if (!cart) {
    return res.status(200).json({ userId, items: [] });
  }

  res.status(200).json(cart);
});

export default router;
