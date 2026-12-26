
require("dotenv").config();

const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function startServer() {
  try {
    // MongoDB connection
    await client.connect();





    const db = client.db("hire_loop");


    const jobsCollection = db.collection("jobs");

    const companyCollection = db.collection("companies")

    const usersCollection = db.collection("user")

    app.get("/api/users" , async(req,res)=>{
      const cursor = usersCollection.find().skip(1)
      const result = await cursor.toArray()
      res.send(result)
    })


    // company related api

    app.post("/api/companies" , async(req,res)=>{

      const company = req.body;
      const newCompany = {
        ...company,
        createdAt : new Date()
      }
      const result = await companyCollection.insertOne(newCompany)
      res.send(result )


    })

    app.get("/api/companies", async(req,res)=>{

      const cursor = companyCollection.find().skip(14)
      const result = await cursor.toArray();
      res.send(result)

    })


    app.get("/api/my/companies", async(req,res)=>{
      const query = {};
      if(req.query.recruiterId){
        query.recruiterId = req.query.recruiterId;
      }
      const result = await companyCollection.findOne(query)
      res.send(result || {} )
    })

    app.post('/api/jobs' , async(req,res)=>{
        const job = req.body;

        const newJob = {
          ...job,
          createdAt : new Date()
        }

        const result  = await jobsCollection.insertOne(newJob);
        res.send(result)
    })

    app.get('/api/jobs', async(req,res)=>{
      const query = {};
      if(req.query.companyId) {
        query.companyId = req.query.companyId
      }

      if(req.query.status){
        query.status = req.query.status;
      }

      const cursor  = jobsCollection.find(query);
      const result  = await cursor.toArray();
      res.send(result)

    })

    app.get("/api/jobs/:id" , async(req,res)=>{

      const id = req.params.id;

      const query = {
        _id : new ObjectId(id)
      }

      const result = await jobsCollection.findOne(query)

      res.send(result)


    })







    // Verify MongoDB connection
    await db.command({ ping: 1 });
    console.log("MongoDB connected successfully!");

    // Test route
    app.get("/", (req, res) => {
      res.send("HireLoop server is running!");
    });

    // Test database route
    app.get("/test-db", async (req, res) => {
      try {
        const totalJobs = await jobsCollection.countDocuments();

        res.json({
          success: true,
          message: "MongoDB is connected",
          totalJobs,
        });
      } catch (error) {
        console.error(error);

        res.status(500).json({
          success: false,
          message: "Database query failed",
        });
      }
    });

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
