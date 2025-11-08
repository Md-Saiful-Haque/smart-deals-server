const express = require('express')
const cors = require('cors')
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express()
const port = process.env.PORT || 3000;
console.log(process.env)

//midleware
app.use(cors())
app.use(express.json())

//simpleDBUser
//YLsSG9XuFet1lmYe

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nmodl3i.mongodb.net/?appName=Cluster0`

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

app.get('/', (req, res) => {
  res.send('server is running')
})

async function run() {
  try {
    await client.connect()

    const myDB = client.db('smartDB')
    const productsCollection = myDB.collection('products')
    const bidsCollection = myDB.collection('bids')
    const usersCollection = myDB.collection('users');

    app.post('/users', async (req, res) => {
      const newUser = req.body;
      const email = req.body.email;
      const query = { email: email }
      const existingUser = await usersCollection.findOne(query);

      if (existingUser) {
        res.send({ message: 'user already exits. do not need to insert again' })
      }
      else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
    })

    app.get('/products', async (req, res) => {
      // const projectFields = { title: 1, price_min: 1, price_max: 1, image: 1 }
      // const cursor = productsCollection.find().sort({ price_min: -1 }).skip(2).limit(2).project(projectFields);
      console.log(req.query)
      const email = req.query.email
      const query = {}
      if (email) {
        query.email = email
      }
      const cursor = productsCollection.find(query)
      const result = await cursor.toArray()
      res.send(result)
    })

    app.get('/latest-product', async (req, res) => {
      const cursor = productsCollection.find().sort({ created_at: -1 }).limit(9)
      const result = await cursor.toArray()
      res.send(result)
    })

    app.get('/products/:id', async (req, res) => {
      const id = req.params.id
      const query = { _id: new ObjectId(id) }
      const result = await productsCollection.findOne(query)
      res.send(result)
    })

    app.post('/products', async (req, res) => {
      const newProduct = req.body
      const result = await productsCollection.insertOne(newProduct)
      res.send(result)
    })

    app.patch('/products/:id', async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      const query = { _id: new ObjectId(id) }
      const update = {
        $set: {
          name: updatedProduct.name,
          price: updatedProduct.price
        }
      }

      const result = await productsCollection.updateOne(query, update)
      res.send(result)
    })

    app.delete('/products/:id', async (req, res) => {
      const id = req.params.id
      const query = { _id: new ObjectId(id) }
      const result = await productsCollection.deleteOne(query)
      res.send(result)
    })

    //bids related api here
    app.get('/bids', async (req, res) => {
      const email = req.query.email
      const query = {}
      if (email) {
        query.buyer_email = email;
      }
      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray()
      res.send(result)
    })

    app.get('/products/bids/:productId', async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId }
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 })
      const result = await cursor.toArray();
      res.send(result);
    })

    app.post('/bids', async (req, res) => {
      const newBids = req.body
      const result = await bidsCollection.insertOne(newBids)
      res.send(result)
    })

    app.delete('/bids/:id', async(req, res) => {
      const id = req.params.id
      const query = { _id: new ObjectId(id)}
      const result = await bidsCollection.deleteOne(query)
      res.send(result)
    })

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  }
  finally {

  }
}
run().catch(console.dir)

app.listen(port, () => {
  console.log(`server is running on port ${port}`)
})