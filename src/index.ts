import express from "express";
import { connectMongoDB } from "./mongo";
import rutasAuth from "./routes/auth";
import rutasProducts from "./routes/products";
import rutasCart from "./routes/cart";
import dotenv from "dotenv";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());

// ENDPOINTS SEGÚN EL ENUNCIADO
app.use("/api/auth", rutasAuth);
app.use("/api/products", rutasProducts);
app.use("/api/cart", rutasCart);

// Catch-all 404 (requerido por el ejercicio)
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.listen(3000, () => console.log("El API ha comenzado baby"));
