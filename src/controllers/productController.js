const fs = require('fs').promises;
const path = require('path');

const dataPath = path.join(__dirname, '../data/products.json');

const readData = async () => {
  const data = await fs.readFile(dataPath, 'utf-8');
  return JSON.parse(data);
};

const writeData = async (data) => {
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2));
};

const getAllProducts = async (req, res) => {
  try {
    const products = await readData();
    const { category } = req.query;

    if (category) {
      const filtered = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
      return res.json(filtered);
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при чтении данных' });
  }
};

const getProductById = async (req, res) => {
  try {
    const products = await readData();
    const product = products.find(p => p.id === parseInt(req.params.id));

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

const createProduct = async (req, res) => {
  try {
    const products = await readData();
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      name: req.body.name,
      category: req.body.category,
      price: req.body.price,
      description: req.body.description,
      inStock: req.body.inStock !== undefined ? req.body.inStock : true
    };

    if (!newProduct.name || !newProduct.price) {
      return res.status(400).json({ error: 'Имя и цена товара обязательны' });
    }

    products.push(newProduct);
    await writeData(products);

    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при создании товара' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const products = await readData();
    const index = products.findIndex(p => p.id === parseInt(req.params.id));

    if (index === -1) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const updatedProduct = {
      ...products[index],
      ...req.body,
      id: products[index].id
    };

    products[index] = updatedProduct;
    await writeData(products);

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при обновлении товара' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    let products = await readData();
    const initialLength = products.length;

    products = products.filter(p => p.id !== parseInt(req.params.id));

    if (products.length === initialLength) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    await writeData(products);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при удалении товара' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};