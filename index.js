const express = require("express");
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

dotenv.config();

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.u9lypro.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db = client.db("spendlyDB"); // ✅ FIXED
    const usersCollection = db.collection("users");
    const incomesCollection = db.collection("incomes");
    const expensesCollection = db.collection("expenses");

    app.get("/users", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    app.post("/users", async (req, res) => {
      const email = req.body.email;
      const existUser = await usersCollection.findOne({ email });

      if (existUser) {
        return res
          .status(200)
          .send({ message: "User already exists ", inserted: false });
      }

      const user = req.body;
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    // Income Adding api
    app.post("/incomes", async (req, res) => {
      const incomeInfo = req.body;
      const result = await incomesCollection.insertOne(incomeInfo);
      res.send(result);
    });

    // GET incomes with email + month + year filter
    app.get("/incomes", async (req, res) => {
      const { email, month, year } = req.query;

      let query = {};

      if (email) {
        query.email = email;
      }

      if (month && year) {
        const startDate = new Date(`${year}-${month}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);

        query.date = {
          $gte: startDate.toISOString().split("T")[0],
          $lt: endDate.toISOString().split("T")[0],
        };
      }

      const result = await incomesCollection.find(query).toArray();
      res.send(result);
    });

    app.post("/expenses", async (req, res) => {
      const expensesInfo = req.body;
      const result = await expensesCollection.insertOne(expensesInfo);
      res.send(result);
    });

    // expenses api to get a single person expenses or all expenses using the same api
    // GET expenses with same filter
    app.get("/expenses", async (req, res) => {
      const { email, month, year } = req.query;

      let query = {};

      if (email) {
        query.email = email;
      }

      if (month && year) {
        const startDate = new Date(`${year}-${month}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);

        query.date = {
          $gte: startDate.toISOString().split("T")[0],
          $lt: endDate.toISOString().split("T")[0],
        };
      }

      const result = await expensesCollection.find(query).toArray();
      res.send(result);
    });


    app.delete("/income/:id", async(req, res) => {
      const id = req.params.id;
      const query = {_id : new ObjectId(id)};

      const result = await incomesCollection.deleteOne(query);
      res.send(result);
    })

     app.delete("/expenses/:id", async(req, res) => {
      const id = req.params.id;
      const query = {_id : new ObjectId(id)};

      const result = await expensesCollection.deleteOne(query);
      res.send(result);
    })

    







    

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server is Running");
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
