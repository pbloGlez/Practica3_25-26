# Practica3_25-26
Enunciado práctica 3
Entrega

    Repositorio GitHub: Entrega la URL de tu repositorio en GitHub.
    La entrega será individual
    Al momento de la entrega se deberá haber creado una Pull Request con los cambios
    Ramas: Debes tener dos ramas principales:
    develop: Contiene el código base y las últimas funcionalidades integradas.
    feature/practica-3: Contiene la solución


users
_id: ObjectId (auto‑generado)
username: String, único, requerido
email: String, único, requerido, formato email válido
passwordHash: String (hash bcrypt)
createdAt: Date (default)
 
products
_id: ObjectId
name: String, requerido
description: String, opcional
price: Number, requerido, >0
stock: Number, requerido, >=0
createdAt: Date (default)
 
carts
_id: ObjectId
userId: ObjectId (referencia a users), único por usuario
items: Array de objetos { productId, quantity }
 
