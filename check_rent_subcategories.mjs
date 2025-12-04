import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    const rentCategory = await db.collection("categories").findOne({
      slug: "rent"
    });
    
    if (!rentCategory) {
      console.error("Rent category not found");
      return;
    }
    
    const rentId = rentCategory._id.toString();
    console.log(`\nRent Category ID: ${rentId}\n`);
    
    const subcategories = await db.collection("subcategories").find({
      categoryId: rentId
    }).toArray();
    
    console.log(`Found ${subcategories.length} subcategories under Rent:\n`);
    subcategories.forEach(sub => {
      console.log(`  - ${sub.name} (${sub.slug}) [ID: ${sub._id}]`);
    });
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);
