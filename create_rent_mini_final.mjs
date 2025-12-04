import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    // IDs from previous check
    const commercialId = "68d4d1658d64a9d355c3873c";
    const agricultureId = "68d4d17b8d64a9d355c3873e";
    
    // Define mini-categories for each
    const commercialMinis = [
      { name: "Shop", slug: "shop" },
      { name: "Office", slug: "office" },
      { name: "Warehouse", slug: "warehouse" },
      { name: "Restaurant", slug: "restaurant" },
      { name: "Studio", slug: "studio" }
    ];
    
    const agricultureMinis = [
      { name: "Farm Land", slug: "farm-land" },
      { name: "Orchard", slug: "orchard" },
      { name: "Dairy Farm", slug: "dairy-farm" },
      { name: "Fishery", slug: "fishery" },
      { name: "Greenhouse", slug: "greenhouse" }
    ];
    
    // Create mini-categories for Commercial under Rent
    console.log("\n📝 Creating mini-categories for Rent → Commercial...\n");
    for (const mini of commercialMinis) {
      const existing = await db.collection("mini_subcategories").findOne({
        subcategoryId: commercialId,
        slug: mini.slug
      });
      
      if (existing) {
        if (!existing.active && !existing.isActive) {
          await db.collection("mini_subcategories").updateOne(
            { _id: existing._id },
            { $set: { active: true, isActive: true, updatedAt: new Date() } }
          );
          console.log(`✅ Activated: ${mini.name}`);
        } else {
          console.log(`ℹ️  Already exists: ${mini.name}`);
        }
      } else {
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: commercialId,
          name: mini.name,
          slug: mini.slug,
          description: `${mini.name} rental property`,
          icon: "",
          iconUrl: "",
          sortOrder: commercialMinis.indexOf(mini),
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Created: ${mini.name}`);
      }
    }
    
    // Create mini-categories for Agriculture under Rent
    console.log("\n📝 Creating mini-categories for Rent → Agriculture...\n");
    for (const mini of agricultureMinis) {
      const existing = await db.collection("mini_subcategories").findOne({
        subcategoryId: agricultureId,
        slug: mini.slug
      });
      
      if (existing) {
        if (!existing.active && !existing.isActive) {
          await db.collection("mini_subcategories").updateOne(
            { _id: existing._id },
            { $set: { active: true, isActive: true, updatedAt: new Date() } }
          );
          console.log(`✅ Activated: ${mini.name}`);
        } else {
          console.log(`ℹ️  Already exists: ${mini.name}`);
        }
      } else {
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: agricultureId,
          name: mini.name,
          slug: mini.slug,
          description: `${mini.name} rental property`,
          icon: "",
          iconUrl: "",
          sortOrder: agricultureMinis.indexOf(mini),
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Created: ${mini.name}`);
      }
    }
    
    // Final counts
    console.log("\n✅ Summary:");
    const commercialCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: commercialId,
      $or: [{ active: true }, { isActive: true }]
    });
    const agricultureCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: agricultureId,
      $or: [{ active: true }, { isActive: true }]
    });
    console.log(`Rent → Commercial: ${commercialCount} mini-categories`);
    console.log(`Rent → Agriculture: ${agricultureCount} mini-categories\n`);
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);
